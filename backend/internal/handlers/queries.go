package handlers

import (
	"context"
	"encoding/json"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// This file holds the read queries shared by the individual endpoints and by
// the aggregated /api/site endpoint, so the SQL for a collection lives in
// exactly one place.

// queryProfile returns the singleton profile row.
func queryProfile(ctx context.Context, db *database.DB) (models.Profile, error) {
	var p models.Profile
	err := db.Pool.QueryRow(ctx,
		`SELECT id, name, COALESCE(major,''), COALESCE(university,''), COALESCE(location,''),
		        COALESCE(status,''), COALESCE(email,''), COALESCE(phone,''),
		        COALESCE(github,''), COALESCE(linkedin,''), COALESCE(gpa,''),
		        COALESCE(short_bio,''), resume_url, media_id, resume_media_id, updated_at
		 FROM profile LIMIT 1`,
	).Scan(&p.ID, &p.Name, &p.Major, &p.University, &p.Location,
		&p.Status, &p.Email, &p.Phone, &p.GitHub, &p.LinkedIn,
		&p.GPA, &p.ShortBio, &p.ResumeURL, &p.MediaID, &p.ResumeMediaID, &p.UpdatedAt)
	return p, err
}

// queryProjects returns all projects ordered by display_order with their metrics.
func queryProjects(ctx context.Context, db *database.DB) ([]models.Project, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, title, COALESCE(subtitle,''), COALESCE(year,''),
		        COALESCE(description,''), full_description, tech,
		        image_url, link, COALESCE(object_position,'center'), media_id,
		        display_order, created_at, updated_at
		 FROM projects ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	projects := []models.Project{}
	for rows.Next() {
		var p models.Project
		if err := rows.Scan(&p.ID, &p.Title, &p.Subtitle, &p.Year,
			&p.Description, &p.FullDescription, &p.Tech,
			&p.ImageURL, &p.Link, &p.ObjectPosition, &p.MediaID,
			&p.DisplayOrder, &p.CreatedAt, &p.UpdatedAt); err != nil {
			continue
		}
		if p.Tech == nil {
			p.Tech = []string{}
		}
		p.Metrics = []models.ProjectMetric{}
		projects = append(projects, p)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	metrics, err := queryAllProjectMetrics(ctx, db)
	if err != nil {
		return nil, err
	}
	for i := range projects {
		if m, ok := metrics[projects[i].ID]; ok {
			projects[i].Metrics = m
		}
	}

	return projects, nil
}

// queryAllProjectMetrics returns every metric grouped by its project id.
func queryAllProjectMetrics(ctx context.Context, db *database.DB) (map[int][]models.ProjectMetric, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, project_id, value, label FROM project_metrics ORDER BY id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	grouped := map[int][]models.ProjectMetric{}
	for rows.Next() {
		var m models.ProjectMetric
		if err := rows.Scan(&m.ID, &m.ProjectID, &m.Value, &m.Label); err != nil {
			continue
		}
		grouped[m.ProjectID] = append(grouped[m.ProjectID], m)
	}
	return grouped, rows.Err()
}

// queryExperiences returns all experiences ordered by display_order.
func queryExperiences(ctx context.Context, db *database.DB) ([]models.Experience, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, COALESCE(year,''), title, COALESCE(organization,''), organization_id,
		        COALESCE(description,''), tags, logo_url, logo_color, media_id,
		        start_year, start_month, end_year, end_month, is_ongoing,
		        display_order, created_at, updated_at
		 FROM experiences ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	experiences := []models.Experience{}
	for rows.Next() {
		var e models.Experience
		if err := rows.Scan(&e.ID, &e.Year, &e.Title, &e.Organization, &e.OrganizationID,
			&e.Description, &e.Tags, &e.LogoURL, &e.LogoColor, &e.MediaID,
			&e.StartYear, &e.StartMonth, &e.EndYear, &e.EndMonth, &e.IsOngoing,
			&e.DisplayOrder, &e.CreatedAt, &e.UpdatedAt); err != nil {
			continue
		}
		if e.Tags == nil {
			e.Tags = []string{}
		}
		experiences = append(experiences, e)
	}
	return experiences, rows.Err()
}

// queryOrganizations returns the Experience graph nodes.
func queryOrganizations(ctx context.Context, db *database.DB) ([]models.Organization, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, name, short_name, logo_url, media_id, x, y, size, rotate,
		        tooltip_placement, display_order
		 FROM organizations ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	organizations := []models.Organization{}
	for rows.Next() {
		var o models.Organization
		if err := rows.Scan(&o.ID, &o.Name, &o.ShortName, &o.LogoURL, &o.MediaID,
			&o.X, &o.Y, &o.Size, &o.Rotate, &o.TooltipPlacement, &o.DisplayOrder); err != nil {
			continue
		}
		organizations = append(organizations, o)
	}
	return organizations, rows.Err()
}

// queryActivities returns the About gallery tiles.
func queryActivities(ctx context.Context, db *database.DB) ([]models.Activity, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, category, tag, title, description, date,
		        image_url, media_id, width, height, display_order
		 FROM activities ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	activities := []models.Activity{}
	for rows.Next() {
		var a models.Activity
		if err := rows.Scan(&a.ID, &a.Category, &a.Tag, &a.Title, &a.Description, &a.Date,
			&a.ImageURL, &a.MediaID, &a.Width, &a.Height, &a.DisplayOrder); err != nil {
			continue
		}
		activities = append(activities, a)
	}
	return activities, rows.Err()
}

// querySkills returns the skill categories.
func querySkills(ctx context.Context, db *database.DB) ([]models.SkillCategory, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, category, items, icon_url, media_id, display_order
		 FROM skill_categories ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	skills := []models.SkillCategory{}
	for rows.Next() {
		var s models.SkillCategory
		if err := rows.Scan(&s.ID, &s.Category, &s.Items, &s.IconURL, &s.MediaID, &s.DisplayOrder); err != nil {
			continue
		}
		if s.Items == nil {
			s.Items = []string{}
		}
		skills = append(skills, s)
	}
	return skills, rows.Err()
}

// queryEducation returns the singleton education row.
func queryEducation(ctx context.Context, db *database.DB) (models.Education, error) {
	var edu models.Education
	err := db.Pool.QueryRow(ctx,
		`SELECT id, COALESCE(degree,''), COALESCE(institution,''),
		        COALESCE(period,''), COALESCE(gpa,''), COALESCE(credits,''),
		        relevant_courseworks, updated_at
		 FROM education LIMIT 1`,
	).Scan(&edu.ID, &edu.Degree, &edu.Institution, &edu.Period,
		&edu.GPA, &edu.Credits, &edu.RelevantCourseworks, &edu.UpdatedAt)
	if edu.RelevantCourseworks == nil {
		edu.RelevantCourseworks = []string{}
	}
	return edu, err
}

// queryCertifications returns all certifications.
func queryCertifications(ctx context.Context, db *database.DB) ([]models.Certification, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, title, issuer, COALESCE(date,''), link, image_url, media_id, display_order
		 FROM certifications ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	certs := []models.Certification{}
	for rows.Next() {
		var c models.Certification
		if err := rows.Scan(&c.ID, &c.Title, &c.Issuer, &c.Date, &c.Link,
			&c.ImageURL, &c.MediaID, &c.DisplayOrder); err != nil {
			continue
		}
		certs = append(certs, c)
	}
	return certs, rows.Err()
}

// queryAwards returns all awards.
func queryAwards(ctx context.Context, db *database.DB) ([]models.Award, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT id, title, COALESCE(year,''), description, tag, image_url, media_id, display_order
		 FROM awards ORDER BY display_order ASC, id ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	awards := []models.Award{}
	for rows.Next() {
		var a models.Award
		if err := rows.Scan(&a.ID, &a.Title, &a.Year, &a.Description, &a.Tag,
			&a.ImageURL, &a.MediaID, &a.DisplayOrder); err != nil {
			continue
		}
		awards = append(awards, a)
	}
	return awards, rows.Err()
}

// querySectionAssets returns every attachment slot of every section.
func querySectionAssets(ctx context.Context, db *database.DB) ([]models.SectionAsset, error) {
	rows, err := db.Pool.Query(ctx,
		`SELECT section, slot, media_id, url, alt, width, height, meta, updated_at
		 FROM section_assets ORDER BY section ASC, slot ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	assets := []models.SectionAsset{}
	for rows.Next() {
		var a models.SectionAsset
		var metaRaw []byte
		if err := rows.Scan(&a.Section, &a.Slot, &a.MediaID, &a.URL, &a.Alt,
			&a.Width, &a.Height, &metaRaw, &a.UpdatedAt); err != nil {
			continue
		}
		a.Meta = map[string]any{}
		if len(metaRaw) > 0 {
			if err := json.Unmarshal(metaRaw, &a.Meta); err != nil {
				a.Meta = map[string]any{}
			}
		}
		assets = append(assets, a)
	}
	return assets, rows.Err()
}

// querySettings returns the singleton settings row. Missing or malformed
// sections fall back to empty values instead of failing the whole request.
func querySettings(ctx context.Context, db *database.DB) (models.SiteSettings, error) {
	var s models.SiteSettings
	var hero, about, contact, navbar, footer []byte
	var updatedAt = models.SiteSettings{}.UpdatedAt

	err := db.Pool.QueryRow(ctx,
		`SELECT hero, about, contact, navbar, footer, updated_at
		 FROM site_settings WHERE id = 1`,
	).Scan(&hero, &about, &contact, &navbar, &footer, &updatedAt)
	if err != nil {
		return s, err
	}

	decode := func(raw []byte, target any) {
		if len(raw) == 0 {
			return
		}
		_ = json.Unmarshal(raw, target)
	}
	decode(hero, &s.Hero)
	decode(about, &s.About)
	decode(contact, &s.Contact)
	decode(navbar, &s.Navbar)
	decode(footer, &s.Footer)
	s.UpdatedAt = updatedAt
	s.Normalize()

	return s, nil
}
