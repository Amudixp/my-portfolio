package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// SettingsHandler serves the editable copy of every section (hero, about,
// contact, navbar, footer) stored in a single settings row.
type SettingsHandler struct {
	db *database.DB
}

// NewSettingsHandler creates a new SettingsHandler.
func NewSettingsHandler(db *database.DB) *SettingsHandler {
	return &SettingsHandler{db: db}
}

// settingsInput accepts a partial payload: only the sections present in the
// body are written, the others keep their current value.
type settingsInput struct {
	Hero    *models.HeroSettings    `json:"hero"`
	About   *models.AboutSettings   `json:"about"`
	Contact *models.ContactSettings `json:"contact"`
	Navbar  *models.NavbarSettings  `json:"navbar"`
	Footer  *models.FooterSettings  `json:"footer"`
}

// Get returns the current settings.
func (h *SettingsHandler) Get(w http.ResponseWriter, r *http.Request) {
	settings, err := querySettings(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch settings"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(settings)
}

// Update writes the submitted sections and returns the fresh state.
func (h *SettingsHandler) Update(w http.ResponseWriter, r *http.Request) {
	var in settingsInput
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	current, err := querySettings(r.Context(), h.db)
	if err != nil {
		http.Error(w, `{"error":"failed to fetch settings"}`, http.StatusInternalServerError)
		return
	}

	if in.Hero != nil {
		current.Hero = *in.Hero
	}
	if in.About != nil {
		current.About = *in.About
	}
	if in.Contact != nil {
		current.Contact = *in.Contact
	}
	if in.Navbar != nil {
		current.Navbar = *in.Navbar
	}
	if in.Footer != nil {
		current.Footer = *in.Footer
	}

	heroRaw, _ := json.Marshal(current.Hero)
	aboutRaw, _ := json.Marshal(current.About)
	contactRaw, _ := json.Marshal(current.Contact)
	navbarRaw, _ := json.Marshal(current.Navbar)
	footerRaw, _ := json.Marshal(current.Footer)

	_, err = h.db.Pool.Exec(r.Context(),
		`INSERT INTO site_settings (id, hero, about, contact, navbar, footer, updated_at)
		 VALUES (1, $1, $2, $3, $4, $5, $6)
		 ON CONFLICT (id) DO UPDATE SET
			hero = EXCLUDED.hero, about = EXCLUDED.about, contact = EXCLUDED.contact,
			navbar = EXCLUDED.navbar, footer = EXCLUDED.footer, updated_at = EXCLUDED.updated_at`,
		heroRaw, aboutRaw, contactRaw, navbarRaw, footerRaw, time.Now(),
	)
	if err != nil {
		http.Error(w, `{"error":"failed to save settings"}`, http.StatusInternalServerError)
		return
	}

	h.Get(w, r)
}
