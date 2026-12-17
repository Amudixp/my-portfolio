package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// SiteHandler serves the aggregated content of the public site. The frontend
// fetches everything in a single request so a visitor never waits for a
// chain of round trips.
type SiteHandler struct {
	db *database.DB
}

// NewSiteHandler creates a new SiteHandler.
func NewSiteHandler(db *database.DB) *SiteHandler {
	return &SiteHandler{db: db}
}

// Get returns every piece of content the public portfolio renders.
func (h *SiteHandler) Get(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	db := h.db

	profile, err := queryProfile(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"profile not found"}`, http.StatusNotFound)
		return
	}

	settings, err := querySettings(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch settings"}`, http.StatusInternalServerError)
		return
	}

	projects, err := queryProjects(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch projects"}`, http.StatusInternalServerError)
		return
	}

	activities, err := queryActivities(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch activities"}`, http.StatusInternalServerError)
		return
	}

	organizations, err := queryOrganizations(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch organizations"}`, http.StatusInternalServerError)
		return
	}

	experiences, err := queryExperiences(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch experiences"}`, http.StatusInternalServerError)
		return
	}

	skills, err := querySkills(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch skills"}`, http.StatusInternalServerError)
		return
	}

	education, err := queryEducation(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"education not found"}`, http.StatusNotFound)
		return
	}

	certifications, err := queryCertifications(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch certifications"}`, http.StatusInternalServerError)
		return
	}

	awards, err := queryAwards(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch awards"}`, http.StatusInternalServerError)
		return
	}

	sectionAssets, err := querySectionAssets(ctx, db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch section assets"}`, http.StatusInternalServerError)
		return
	}

	content := models.SiteContent{
		Profile:        profile,
		Hero:           settings.Hero,
		About:          settings.About,
		Contact:        settings.Contact,
		Navbar:         settings.Navbar,
		Footer:         settings.Footer,
		SectionAssets:  sectionAssets,
		Projects:       projects,
		Activities:     activities,
		Organizations:  organizations,
		Experiences:    experiences,
		Skills:         skills,
		Education:      education,
		Certifications: certifications,
		Awards:         awards,
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
	json.NewEncoder(w).Encode(content)
}
