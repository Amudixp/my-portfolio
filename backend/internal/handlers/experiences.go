package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
	"github.com/go-chi/chi/v5"
)

// ExperienceHandler handles experience-related API endpoints.
type ExperienceHandler struct {
	db *database.DB
}

// NewExperienceHandler creates a new ExperienceHandler.
func NewExperienceHandler(db *database.DB) *ExperienceHandler {
	return &ExperienceHandler{db: db}
}

// List returns all experiences ordered by display_order.
func (h *ExperienceHandler) List(w http.ResponseWriter, r *http.Request) {
	experiences, err := queryExperiences(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch experiences"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(experiences)
}

// Create creates a new experience.
func (h *ExperienceHandler) Create(w http.ResponseWriter, r *http.Request) {
	var e models.Experience
	if err := json.NewDecoder(r.Body).Decode(&e); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	normalizeExperience(&e)

	now := time.Now()
	err := h.db.Pool.QueryRow(r.Context(),
		`INSERT INTO experiences (year, title, organization, organization_id, description, tags, logo_url, logo_color,
		                          media_id, start_year, start_month, end_year, end_month, is_ongoing,
		                          display_order, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
		 RETURNING id`,
		e.Year, e.Title, e.Organization, e.OrganizationID, e.Description,
		e.Tags, e.LogoURL, e.LogoColor, e.MediaID,
		e.StartYear, e.StartMonth, e.EndYear, e.EndMonth, e.IsOngoing,
		e.DisplayOrder, now, now,
	).Scan(&e.ID)

	if err != nil {
		http.Error(w, `{"error":"failed to create experience"}`, http.StatusInternalServerError)
		return
	}

	e.CreatedAt = now
	e.UpdatedAt = now

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(e)
}

// Update updates an existing experience.
func (h *ExperienceHandler) Update(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid experience ID"}`, http.StatusBadRequest)
		return
	}

	var e models.Experience
	if err := json.NewDecoder(r.Body).Decode(&e); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	normalizeExperience(&e)

	now := time.Now()
	result, err := h.db.Pool.Exec(r.Context(),
		`UPDATE experiences SET
			year = $1, title = $2, organization = $3, organization_id = $4, description = $5,
			tags = $6, logo_url = $7, logo_color = $8, media_id = $9,
			start_year = $10, start_month = $11, end_year = $12, end_month = $13, is_ongoing = $14,
			display_order = $15, updated_at = $16
		 WHERE id = $17`,
		e.Year, e.Title, e.Organization, e.OrganizationID, e.Description,
		e.Tags, e.LogoURL, e.LogoColor, e.MediaID,
		e.StartYear, e.StartMonth, e.EndYear, e.EndMonth, e.IsOngoing,
		e.DisplayOrder, now, id,
	)

	if err != nil {
		http.Error(w, `{"error":"failed to update experience"}`, http.StatusInternalServerError)
		return
	}

	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"experience not found"}`, http.StatusNotFound)
		return
	}

	e.ID = id
	e.UpdatedAt = now

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(e)
}

// Delete removes an experience.
func (h *ExperienceHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid experience ID"}`, http.StatusBadRequest)
		return
	}

	result, err := h.db.Pool.Exec(r.Context(), "DELETE FROM experiences WHERE id = $1", id)
	if err != nil {
		http.Error(w, `{"error":"failed to delete experience"}`, http.StatusInternalServerError)
		return
	}

	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"experience not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "experience deleted"})
}

// Reorder rewrites the display order of every experience in one request.
func (h *ExperienceHandler) Reorder(w http.ResponseWriter, r *http.Request) {
	reorderByID(w, r, h.db, "experiences")
}

// normalizeExperience maps unset optional fields to NULL so an empty
// organization picker never trips the organizations foreign key.
func normalizeExperience(e *models.Experience) {
	if e.Tags == nil {
		e.Tags = []string{}
	}
	e.OrganizationID = blankOrNil(e.OrganizationID)
	e.MediaID = positiveOrNil(e.MediaID)
	if e.IsOngoing {
		e.EndYear = nil
		e.EndMonth = nil
	}
}
