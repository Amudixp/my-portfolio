package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
	"github.com/go-chi/chi/v5"
)

// ActivityHandler serves the About "Campus Life & Exposure" gallery.
type ActivityHandler struct {
	db *database.DB
}

// NewActivityHandler creates a new ActivityHandler.
func NewActivityHandler(db *database.DB) *ActivityHandler {
	return &ActivityHandler{db: db}
}

// List returns all activities ordered by display_order.
func (h *ActivityHandler) List(w http.ResponseWriter, r *http.Request) {
	activities, err := queryActivities(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch activities"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(activities)
}

// Create adds a new gallery tile.
func (h *ActivityHandler) Create(w http.ResponseWriter, r *http.Request) {
	var a models.Activity
	if err := json.NewDecoder(r.Body).Decode(&a); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	a.Title = strings.TrimSpace(a.Title)
	if a.Title == "" {
		http.Error(w, `{"error":"title is required"}`, http.StatusBadRequest)
		return
	}
	if a.Category == "" {
		a.Category = "Event"
	}

	err := h.db.Pool.QueryRow(r.Context(),
		`INSERT INTO activities (category, tag, title, description, date, media_id, image_url, width, height, display_order)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		 RETURNING id`,
		a.Category, a.Tag, a.Title, a.Description, a.Date, a.MediaID,
		a.ImageURL, a.Width, a.Height, a.DisplayOrder,
	).Scan(&a.ID)
	if err != nil {
		http.Error(w, `{"error":"failed to create activity"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(a)
}

// Update replaces an existing gallery tile.
func (h *ActivityHandler) Update(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid activity ID"}`, http.StatusBadRequest)
		return
	}

	var a models.Activity
	if err := json.NewDecoder(r.Body).Decode(&a); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	a.Title = strings.TrimSpace(a.Title)
	if a.Title == "" {
		http.Error(w, `{"error":"title is required"}`, http.StatusBadRequest)
		return
	}
	if a.Category == "" {
		a.Category = "Event"
	}

	result, err := h.db.Pool.Exec(r.Context(),
		`UPDATE activities SET
			category = $1, tag = $2, title = $3, description = $4, date = $5,
			media_id = $6, image_url = $7, width = $8, height = $9, display_order = $10
		 WHERE id = $11`,
		a.Category, a.Tag, a.Title, a.Description, a.Date, a.MediaID,
		a.ImageURL, a.Width, a.Height, a.DisplayOrder, id,
	)
	if err != nil {
		http.Error(w, `{"error":"failed to update activity"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"activity not found"}`, http.StatusNotFound)
		return
	}

	a.ID = id
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(a)
}

// Delete removes a gallery tile.
func (h *ActivityHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(chi.URLParam(r, "id"))
	if err != nil {
		http.Error(w, `{"error":"invalid activity ID"}`, http.StatusBadRequest)
		return
	}

	result, err := h.db.Pool.Exec(r.Context(), "DELETE FROM activities WHERE id = $1", id)
	if err != nil {
		http.Error(w, `{"error":"failed to delete activity"}`, http.StatusInternalServerError)
		return
	}
	if result.RowsAffected() == 0 {
		http.Error(w, `{"error":"activity not found"}`, http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "activity deleted"})
}

// Reorder rewrites the display order of every activity in one request.
func (h *ActivityHandler) Reorder(w http.ResponseWriter, r *http.Request) {
	reorderByID(w, r, h.db, "activities")
}
