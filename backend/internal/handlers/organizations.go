package handlers

import (
	"encoding/json"
	"net/http"
	"regexp"
	"strings"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
	"github.com/go-chi/chi/v5"
)

// OrganizationHandler serves the organization nodes of the Experience
// hub-and-spoke diagram. The id is a slug because experiences reference it.
type OrganizationHandler struct {
	db *database.DB
}

// NewOrganizationHandler creates a new OrganizationHandler.
func NewOrganizationHandler(db *database.DB) *OrganizationHandler {
	return &OrganizationHandler{db: db}
}

// slugPattern accepts the lowercase slugs used as organization ids.
var slugPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,39}$`)

// List returns all organizations.
func (h *OrganizationHandler) List(w http.ResponseWriter, r *http.Request) {
	organizations, err := queryOrganizations(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch organizations"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(organizations)
}

// Create adds a new organization node.
func (h *OrganizationHandler) Create(w http.ResponseWriter, r *http.Request) {
	var o models.Organization
	if err := json.NewDecoder(r.Body).Decode(&o); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	o.ID = strings.ToLower(strings.TrimSpace(o.ID))
	o.Name = strings.TrimSpace(o.Name)
	if !slugPattern.MatchString(o.ID) {
		http.Error(w, `{"error":"id must be a lowercase slug (a-z, 0-9 and dashes)"}`, http.StatusBadRequest)
		return
	}
	if o.Name == "" {
		http.Error(w, `{"error":"name is required"}`, http.StatusBadRequest)
		return
	}
	h.resolveLogo(r, &o)

	err := h.db.Pool.QueryRow(r.Context(),
		`INSERT INTO organizations (id, name, short_name, media_id, logo_url, x, y, size, rotate, tooltip_placement, display_order)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
		 RETURNING id`,
		o.ID, o.Name, o.ShortName, o.MediaID, o.LogoURL, o.X, o.Y, o.Size,
		o.Rotate, o.TooltipPlacement, o.DisplayOrder,
	).Scan(&o.ID)
	if err != nil {
		http.Error(w, `{"error":"failed to create organization"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(o)
}

// Update replaces an existing organization node.
func (h *OrganizationHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "id")))

	var o models.Organization
	if err := json.NewDecoder(r.Body).Decode(&o); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	o.Name = strings.TrimSpace(o.Name)
	if o.Name == "" {
		http.Error(w, `{"error":"name is required"}`, http.StatusBadRequest)
		return
	}
	h.resolveLogo(r, &o)

	result, err := h.db.Pool.Exec(r.Context(),
		`UPDATE organizations SET
			name = $1, short_name = $2, media_id = $3, logo_url = $4, x = $5, y = $6,
			size = $7, rotate = $8, tooltip_placement = $9, display_order = $10
		 WHERE id = $11`,
		o.Name, o.ShortName, o.MediaID, o.LogoURL, o.X, o.Y, o.Size,
		o.Rotate, o.TooltipPlacement, o.DisplayOrder, id,
	)
	if err != nil {
		http.Error(w, `{"error":"failed to update organization"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"organization not found"}`, http.StatusNotFound)
		return
	}

	o.ID = id
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(o)
}

// Delete removes an organization node. Experiences that still point to it
// keep their data but lose the graph link.
func (h *OrganizationHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := strings.ToLower(strings.TrimSpace(chi.URLParam(r, "id")))

	result, err := h.db.Pool.Exec(r.Context(), "DELETE FROM organizations WHERE id = $1", id)
	if err != nil {
		http.Error(w, `{"error":"failed to delete organization"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"organization not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "organization deleted"})
}

// Reorder rewrites the display order of every organization in one request.
// Organizations use a text slug as id, so the text-keyed variant is used.
func (h *OrganizationHandler) Reorder(w http.ResponseWriter, r *http.Request) {
	reorderByIDParam(w, r, h.db, "organizations", "id")
}

// resolveLogo fills the logo URL from the media library when a media id is given.
func (h *OrganizationHandler) resolveLogo(r *http.Request, o *models.Organization) {
	if o.MediaID == nil || *o.MediaID <= 0 {
		return
	}
	var m models.Media
	err := h.db.Pool.QueryRow(r.Context(),
		`SELECT url FROM media WHERE id = $1`, *o.MediaID,
	).Scan(&m.URL)
	if err == nil {
		o.LogoURL = &m.URL
	}
}
