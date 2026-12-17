package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
	"github.com/go-chi/chi/v5"
)

// MediaHandler serves the media library: the registry of every asset that was
// uploaded to Cloudinary and referenced by the site content.
type MediaHandler struct {
	db *database.DB
}

// NewMediaHandler creates a new MediaHandler.
func NewMediaHandler(db *database.DB) *MediaHandler {
	return &MediaHandler{db: db}
}

// mediaInput is the payload the CMS sends after a direct Cloudinary upload.
type mediaInput struct {
	PublicID string  `json:"publicId"`
	URL      string  `json:"url"`
	Filename *string `json:"filename"`
	MimeType *string `json:"mimeType"`
	Bytes    *int    `json:"bytes"`
	Width    *int    `json:"width"`
	Height   *int    `json:"height"`
	Alt      *string `json:"alt"`
	Folder   *string `json:"folder"`
}

// List returns the media library, newest first. Supports ?folder= and ?q=.
func (h *MediaHandler) List(w http.ResponseWriter, r *http.Request) {
	folder := strings.TrimSpace(r.URL.Query().Get("folder"))
	search := strings.TrimSpace(r.URL.Query().Get("q"))

	query := `SELECT id, public_id, url, filename, mime_type, bytes, width, height, alt, folder, created_at
	          FROM media`
	args := []any{}
	if folder != "" {
		query += ` WHERE folder = $1`
		args = append(args, folder)
	}
	if search != "" {
		if len(args) > 0 {
			query += ` AND (filename ILIKE $2 OR alt ILIKE $2 OR public_id ILIKE $2)`
		} else {
			query += ` WHERE (filename ILIKE $1 OR alt ILIKE $1 OR public_id ILIKE $1)`
		}
		args = append(args, "%"+search+"%")
	}
	query += ` ORDER BY created_at DESC, id DESC`

	rows, err := h.db.Pool.Query(r.Context(), query, args...)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch media"}`, http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	items := []models.Media{}
	for rows.Next() {
		var m models.Media
		if err := rows.Scan(&m.ID, &m.PublicID, &m.URL, &m.Filename, &m.MimeType,
			&m.Bytes, &m.Width, &m.Height, &m.Alt, &m.Folder, &m.CreatedAt); err != nil {
			continue
		}
		items = append(items, m)
	}
	if err := rows.Err(); err != nil {
		http.Error(w, `{"error":"failed to fetch media"}`, http.StatusInternalServerError)
		return
	}

	usage, err := collectMediaUsage(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch media usage"}`, http.StatusInternalServerError)
		return
	}
	for i := range items {
		items[i].Usage = usage[items[i].ID]
		if items[i].Usage == nil {
			items[i].Usage = []models.MediaUsage{}
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(items)
}

// Register records an asset that the CMS uploaded straight to Cloudinary.
func (h *MediaHandler) Register(w http.ResponseWriter, r *http.Request) {
	var in mediaInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	if in.PublicID == "" || in.URL == "" {
		http.Error(w, `{"error":"publicId and url are required"}`, http.StatusBadRequest)
		return
	}

	var id int
	err := h.db.Pool.QueryRow(r.Context(),
		`INSERT INTO media (public_id, url, filename, mime_type, bytes, width, height, alt, folder)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		 ON CONFLICT (public_id) DO UPDATE SET url = EXCLUDED.url
		 RETURNING id`,
		in.PublicID, in.URL, in.Filename, in.MimeType, in.Bytes,
		in.Width, in.Height, in.Alt, in.Folder,
	).Scan(&id)
	if err != nil {
		http.Error(w, `{"error":"failed to register media"}`, http.StatusInternalServerError)
		return
	}

	h.respondWithMedia(w, r, id, http.StatusCreated)
}

// Update changes the mutable metadata of an asset.
func (h *MediaHandler) Update(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid media ID"}`, http.StatusBadRequest)
		return
	}

	var in mediaInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	result, err := h.db.Pool.Exec(r.Context(),
		`UPDATE media SET alt = COALESCE($1, alt), filename = COALESCE($2, filename) WHERE id = $3`,
		in.Alt, in.Filename, id,
	)
	if err != nil {
		http.Error(w, `{"error":"failed to update media"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"media not found"}`, http.StatusNotFound)
		return
	}

	h.respondWithMedia(w, r, id, http.StatusOK)
}

// Delete removes an asset. Assets that are still referenced by content are
// rejected so the public site never ends up with a broken image.
func (h *MediaHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid media ID"}`, http.StatusBadRequest)
		return
	}

	usage, err := collectMediaUsage(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch media usage"}`, http.StatusInternalServerError)
		return
	}
	if refs := usage[id]; len(refs) > 0 {
		labels := make([]string, 0, len(refs))
		for _, u := range refs {
			labels = append(labels, u.Label)
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusConflict)
		json.NewEncoder(w).Encode(map[string]any{
			"error":   "media is in use",
			"message": "Asset is still used by: " + strings.Join(labels, ", "),
			"usage":   refs,
		})
		return
	}

	result, err := h.db.Pool.Exec(r.Context(), "DELETE FROM media WHERE id = $1", id)
	if err != nil {
		http.Error(w, `{"error":"failed to delete media"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"media not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "media deleted"})
}

// respondWithMedia writes a single media entry, including its usage list.
func (h *MediaHandler) respondWithMedia(w http.ResponseWriter, r *http.Request, id, status int) {
	usage, err := collectMediaUsage(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch media usage"}`, http.StatusInternalServerError)
		return
	}

	var m models.Media
	err = h.db.Pool.QueryRow(r.Context(),
		`SELECT id, public_id, url, filename, mime_type, bytes, width, height, alt, folder, created_at
		 FROM media WHERE id = $1`, id,
	).Scan(&m.ID, &m.PublicID, &m.URL, &m.Filename, &m.MimeType,
		&m.Bytes, &m.Width, &m.Height, &m.Alt, &m.Folder, &m.CreatedAt)
	if err != nil {
		http.Error(w, `{"error":"media not found"}`, http.StatusNotFound)
		return
	}

	m.Usage = usage[m.ID]
	if m.Usage == nil {
		m.Usage = []models.MediaUsage{}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(m)
}

// collectMediaUsage maps every media id to the content that references it.
func collectMediaUsage(ctx context.Context, db *database.DB) (map[int][]models.MediaUsage, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT media_id, kind, label, ref_id FROM (
			SELECT media_id, 'section' AS kind, section || '.' || slot AS label, section AS ref_id
			FROM section_assets WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'activity', title, id::text FROM activities WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'organization', name, id FROM organizations WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'project', title, id::text FROM projects WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'experience', title, id::text FROM experiences WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'certification', title, id::text FROM certifications WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'award', title, id::text FROM awards WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'skill', category, id::text FROM skill_categories WHERE media_id IS NOT NULL
			UNION ALL
			SELECT media_id, 'profile', 'profile photo', 'profile' FROM profile WHERE media_id IS NOT NULL
			UNION ALL
			SELECT resume_media_id, 'profile', 'resume (CV)', 'profile' FROM profile WHERE resume_media_id IS NOT NULL
		) refs ORDER BY kind, label`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	usage := map[int][]models.MediaUsage{}
	for rows.Next() {
		var mediaID int
		var u models.MediaUsage
		if err := rows.Scan(&mediaID, &u.Type, &u.Label, &u.RefID); err != nil {
			continue
		}
		usage[mediaID] = append(usage[mediaID], u)
	}
	return usage, rows.Err()
}
