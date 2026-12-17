package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
	"github.com/go-chi/chi/v5"
)

// SectionAssetHandler serves the attachment slots of a section, for example
// hero.background or contact.qr. Every section owns the same small set of
// slots, so the CMS can render one reusable attachment widget for all of them.
type SectionAssetHandler struct {
	db *database.DB
}

// NewSectionAssetHandler creates a new SectionAssetHandler.
func NewSectionAssetHandler(db *database.DB) *SectionAssetHandler {
	return &SectionAssetHandler{db: db}
}

// sectionAssetInput is the payload for a slot upsert. When mediaId is set the
// URL and the intrinsic dimensions are resolved from the media library so the
// CMS never has to repeat them.
type sectionAssetInput struct {
	MediaID *int           `json:"mediaId"`
	URL     *string        `json:"url"`
	Alt     *string        `json:"alt"`
	Width   *int           `json:"width"`
	Height  *int           `json:"height"`
	Meta    map[string]any `json:"meta"`
}

// List returns every section attachment slot.
func (h *SectionAssetHandler) List(w http.ResponseWriter, r *http.Request) {
	assets, err := querySectionAssets(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch section assets"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(assets)
}

// Upsert creates or replaces a single attachment slot.
func (h *SectionAssetHandler) Upsert(w http.ResponseWriter, r *http.Request) {
	section := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "section")))
	slot := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "slot")))
	if section == "" || slot == "" {
		http.Error(w, `{"error":"section and slot are required"}`, http.StatusBadRequest)
		return
	}

	var in sectionAssetInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	url := in.URL
	alt := in.Alt
	width := in.Width
	height := in.Height

	// Resolve the asset metadata from the media library when a media id is given.
	if in.MediaID != nil && *in.MediaID > 0 {
		var m models.Media
		err := h.db.Pool.QueryRow(r.Context(),
			`SELECT url, width, height, alt FROM media WHERE id = $1`, *in.MediaID,
		).Scan(&m.URL, &m.Width, &m.Height, &m.Alt)
		if err != nil {
			http.Error(w, `{"error":"media not found"}`, http.StatusNotFound)
			return
		}
		url = &m.URL
		width = m.Width
		height = m.Height
		if alt == nil {
			alt = m.Alt
		}
	}

	meta := in.Meta
	if meta == nil {
		meta = map[string]any{}
	}
	metaRaw, err := json.Marshal(meta)
	if err != nil {
		http.Error(w, `{"error":"invalid meta payload"}`, http.StatusBadRequest)
		return
	}

	var asset models.SectionAsset
	var metaOut []byte
	err = h.db.Pool.QueryRow(r.Context(),
		`INSERT INTO section_assets (section, slot, media_id, url, alt, width, height, meta, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		 ON CONFLICT (section, slot) DO UPDATE SET
			media_id = EXCLUDED.media_id, url = EXCLUDED.url, alt = EXCLUDED.alt,
			width = EXCLUDED.width, height = EXCLUDED.height, meta = EXCLUDED.meta,
			updated_at = EXCLUDED.updated_at
		 RETURNING section, slot, media_id, url, alt, width, height, meta, updated_at`,
		section, slot, in.MediaID, url, alt, width, height, metaRaw, time.Now(),
	).Scan(&asset.Section, &asset.Slot, &asset.MediaID, &asset.URL, &asset.Alt,
		&asset.Width, &asset.Height, &metaOut, &asset.UpdatedAt)
	if err != nil {
		http.Error(w, `{"error":"failed to save section asset"}`, http.StatusInternalServerError)
		return
	}

	asset.Meta = map[string]any{}
	if len(metaOut) > 0 {
		_ = json.Unmarshal(metaOut, &asset.Meta)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(asset)
}

// Delete clears a single attachment slot. The slot stays in place so the CMS
// keeps showing the same form, only the attachment is removed.
func (h *SectionAssetHandler) Delete(w http.ResponseWriter, r *http.Request) {
	section := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "section")))
	slot := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "slot")))

	result, err := h.db.Pool.Exec(r.Context(),
		`UPDATE section_assets SET media_id = NULL, url = NULL, alt = NULL,
		        width = NULL, height = NULL, updated_at = $1
		 WHERE section = $2 AND slot = $3`,
		time.Now(), section, slot,
	)
	if err != nil {
		http.Error(w, `{"error":"failed to delete section asset"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"section asset not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "section asset removed"})
}
