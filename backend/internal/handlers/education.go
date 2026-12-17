package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// EducationHandler handles education-related API endpoints.
type EducationHandler struct {
	db *database.DB
}

// NewEducationHandler creates a new EducationHandler.
func NewEducationHandler(db *database.DB) *EducationHandler {
	return &EducationHandler{db: db}
}

// Get returns the education data along with certifications and awards.
func (h *EducationHandler) Get(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	edu, err := queryEducation(ctx, h.db)
	if err != nil {
		http.Error(w, `{"error":"education not found"}`, http.StatusNotFound)
		return
	}

	certs, err := queryCertifications(ctx, h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch certifications"}`, http.StatusInternalServerError)
		return
	}

	awards, err := queryAwards(ctx, h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch awards"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(models.EducationFull{
		Education:      edu,
		Certifications: certs,
		Awards:         awards,
	})
}

// Update updates the education data.
func (h *EducationHandler) Update(w http.ResponseWriter, r *http.Request) {
	var edu models.Education
	if err := json.NewDecoder(r.Body).Decode(&edu); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	_, err := h.db.Pool.Exec(r.Context(),
		`UPDATE education SET
			degree = $1, institution = $2, period = $3, gpa = $4,
			credits = $5, relevant_courseworks = $6, updated_at = $7
		 WHERE id = (SELECT id FROM education LIMIT 1)`,
		edu.Degree, edu.Institution, edu.Period, edu.GPA,
		edu.Credits, edu.RelevantCourseworks, time.Now(),
	)

	if err != nil {
		http.Error(w, `{"error":"failed to update education"}`, http.StatusInternalServerError)
		return
	}

	h.Get(w, r)
}
