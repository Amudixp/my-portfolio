package models

import "time"

// JSON field names here are the API contract. They are mirrored by
// cms/src/lib/types.ts and frontend/src/types/api.ts; change all three together.

// Profile represents the portfolio owner's profile (singleton row).
type Profile struct {
	ID            int       `json:"id"`
	Name          string    `json:"name"`
	Major         string    `json:"major"`
	University    string    `json:"university"`
	Location      string    `json:"location"`
	Status        string    `json:"status"`
	Email         string    `json:"email"`
	Phone         string    `json:"phone"`
	GitHub        string    `json:"github"`
	LinkedIn      string    `json:"linkedin"`
	GPA           string    `json:"gpa"`
	ShortBio      string    `json:"shortBio"`
	ResumeURL     *string   `json:"resume,omitempty"`
	MediaID       *int      `json:"mediaId,omitempty"`
	ResumeMediaID *int      `json:"resumeMediaId,omitempty"`
	UpdatedAt     time.Time `json:"updatedAt"`
}

// Project represents a portfolio project.
type Project struct {
	ID              int             `json:"id"`
	Title           string          `json:"title"`
	Subtitle        string          `json:"subtitle"`
	Year            string          `json:"year"`
	Description     string          `json:"description"`
	FullDescription *string         `json:"fullDescription,omitempty"`
	Tech            []string        `json:"tech"`
	ImageURL        *string         `json:"image,omitempty"`
	Link            *string         `json:"link,omitempty"`
	ObjectPosition  string          `json:"objectPosition"`
	MediaID         *int            `json:"mediaId,omitempty"`
	Metrics         []ProjectMetric `json:"metrics"`
	DisplayOrder    int             `json:"displayOrder"`
	CreatedAt       time.Time       `json:"createdAt"`
	UpdatedAt       time.Time       `json:"updatedAt"`
}

// ProjectMetric represents a project's metric (e.g. "Top 15" / "NATIONAL FINALIST").
type ProjectMetric struct {
	ID        int    `json:"id"`
	ProjectID int    `json:"projectId"`
	Value     string `json:"value"`
	Label     string `json:"label"`
}

// Experience represents a work/organizational experience entry.
type Experience struct {
	ID             int       `json:"id"`
	Year           string    `json:"year"`
	Title          string    `json:"title"`
	Organization   string    `json:"organization"`
	OrganizationID *string   `json:"organizationId,omitempty"`
	Description    string    `json:"description"`
	Tags           []string  `json:"tags"`
	LogoURL        *string   `json:"logoImagePath,omitempty"`
	LogoColor      *string   `json:"logoColor,omitempty"`
	MediaID        *int      `json:"mediaId,omitempty"`
	StartYear      *int      `json:"startYear,omitempty"`
	StartMonth     *int      `json:"startMonth,omitempty"`
	EndYear        *int      `json:"endYear,omitempty"`
	EndMonth       *int      `json:"endMonth,omitempty"`
	IsOngoing      bool      `json:"isOngoing"`
	DisplayOrder   int       `json:"displayOrder"`
	CreatedAt      time.Time `json:"createdAt"`
	UpdatedAt      time.Time `json:"updatedAt"`
}

// Organization is a node of the Experience hub-and-spoke diagram. Its id is a
// slug because experiences reference it.
type Organization struct {
	ID               string  `json:"id"`
	Name             string  `json:"name"`
	ShortName        *string `json:"shortName,omitempty"`
	LogoURL          *string `json:"logo,omitempty"`
	MediaID          *int    `json:"mediaId,omitempty"`
	X                int     `json:"x"`
	Y                int     `json:"y"`
	Size             int     `json:"size"`
	Rotate           float64 `json:"rotate"`
	TooltipPlacement *string `json:"tooltipPlacement,omitempty"`
	DisplayOrder     int     `json:"displayOrder"`
}

// Activity is a tile of the About "Campus Life & Exposure" gallery.
type Activity struct {
	ID           int     `json:"id"`
	Category     string  `json:"category"`
	Tag          *string `json:"tag,omitempty"`
	Title        string  `json:"title"`
	Description  *string `json:"description,omitempty"`
	Date         *string `json:"date,omitempty"`
	ImageURL     *string `json:"image,omitempty"`
	MediaID      *int    `json:"mediaId,omitempty"`
	Width        *int    `json:"width,omitempty"`
	Height       *int    `json:"height,omitempty"`
	DisplayOrder int     `json:"displayOrder"`
}

// SkillCategory represents a group of skills (e.g. "Languages": ["Go", "Python"]).
type SkillCategory struct {
	ID           int      `json:"id"`
	Category     string   `json:"category"`
	Items        []string `json:"items"`
	IconURL      *string  `json:"icon,omitempty"`
	MediaID      *int     `json:"mediaId,omitempty"`
	DisplayOrder int      `json:"displayOrder"`
}

// Education represents education data (singleton row).
type Education struct {
	ID                  int       `json:"id"`
	Degree              string    `json:"degree"`
	Institution         string    `json:"institution"`
	Period              string    `json:"period"`
	GPA                 string    `json:"gpa"`
	Credits             string    `json:"credits"`
	RelevantCourseworks []string  `json:"relevantCourseworks"`
	UpdatedAt           time.Time `json:"updatedAt"`
}

// Certification represents a professional certification.
type Certification struct {
	ID           int     `json:"id"`
	Title        string  `json:"title"`
	Issuer       *string `json:"issuer,omitempty"`
	Date         string  `json:"date"`
	Link         *string `json:"link,omitempty"`
	ImageURL     *string `json:"image,omitempty"`
	MediaID      *int    `json:"mediaId,omitempty"`
	DisplayOrder int     `json:"displayOrder"`
}

// Award represents an award or achievement.
type Award struct {
	ID           int     `json:"id"`
	Title        string  `json:"title"`
	Year         string  `json:"year"`
	Description  *string `json:"description,omitempty"`
	Tag          *string `json:"tag,omitempty"`
	ImageURL     *string `json:"image,omitempty"`
	MediaID      *int    `json:"mediaId,omitempty"`
	DisplayOrder int     `json:"displayOrder"`
}

// EducationFull bundles education with its certifications and awards.
type EducationFull struct {
	Education      Education       `json:"education"`
	Certifications []Certification `json:"certifications"`
	Awards         []Award         `json:"awards"`
}

// --- Media library and section attachments ---

// Media is an asset uploaded to Cloudinary and registered in the library.
type Media struct {
	ID        int          `json:"id"`
	PublicID  string       `json:"publicId"`
	URL       string       `json:"url"`
	Filename  *string      `json:"filename,omitempty"`
	MimeType  *string      `json:"mimeType,omitempty"`
	Bytes     *int         `json:"bytes,omitempty"`
	Width     *int         `json:"width,omitempty"`
	Height    *int         `json:"height,omitempty"`
	Alt       *string      `json:"alt,omitempty"`
	Folder    *string      `json:"folder,omitempty"`
	CreatedAt time.Time    `json:"createdAt"`
	Usage     []MediaUsage `json:"usage"`
}

// MediaUsage names one piece of content that references a media asset.
type MediaUsage struct {
	Type  string `json:"type"`
	Label string `json:"label"`
	RefID string `json:"refId"`
}

// SectionAsset is the attachment of one slot of a section, e.g. hero.background.
type SectionAsset struct {
	Section   string         `json:"section"`
	Slot      string         `json:"slot"`
	MediaID   *int           `json:"mediaId,omitempty"`
	URL       *string        `json:"url,omitempty"`
	Alt       *string        `json:"alt,omitempty"`
	Width     *int           `json:"width,omitempty"`
	Height    *int           `json:"height,omitempty"`
	Meta      map[string]any `json:"meta"`
	UpdatedAt time.Time      `json:"updatedAt"`
}

// --- Section copy (site_settings row) ---

// HeroSettings is the editable copy of the Hero section.
type HeroSettings struct {
	Title      string `json:"title"`
	Subtitle   string `json:"subtitle"`
	CTALabel   string `json:"ctaLabel"`
	CTAHref    string `json:"ctaHref"`
	ScrollHint string `json:"scrollHint"`
}

// AboutStat is one stat card of the About section.
type AboutStat struct {
	Label   string `json:"label"`
	Value   string `json:"value"`
	Subtext string `json:"subtext"`
}

// AboutSettings is the editable copy of the About section.
type AboutSettings struct {
	Heading      string      `json:"heading"`
	Subheading   string      `json:"subheading"`
	FeedLabel    string      `json:"feedLabel"`
	GalleryTitle string      `json:"galleryTitle"`
	Stats        []AboutStat `json:"stats"`
}

// ContactSettings is the editable copy of the Contact section.
type ContactSettings struct {
	Heading      string `json:"heading"`
	BigText      string `json:"bigText"`
	Paragraph    string `json:"paragraph"`
	CTALabel     string `json:"ctaLabel"`
	CardCaption  string `json:"cardCaption"`
	CardSubtitle string `json:"cardSubtitle"`
	FlipHint     string `json:"flipHint"`
	QRLabel      string `json:"qrLabel"`
	QRSubtitle   string `json:"qrSubtitle"`
}

// NavLink is one entry of the navigation menu.
type NavLink struct {
	Name string `json:"name"`
	Href string `json:"href"`
}

// NavbarSettings is the editable navigation menu.
type NavbarSettings struct {
	Links []NavLink `json:"links"`
}

// FooterSettings is the editable footer copy.
type FooterSettings struct {
	Text string `json:"text"`
}

// SiteSettings is the singleton row holding every section's copy.
type SiteSettings struct {
	Hero      HeroSettings    `json:"hero"`
	About     AboutSettings   `json:"about"`
	Contact   ContactSettings `json:"contact"`
	Navbar    NavbarSettings  `json:"navbar"`
	Footer    FooterSettings  `json:"footer"`
	UpdatedAt time.Time       `json:"updatedAt"`
}

// Normalize replaces nil lists with empty ones so clients can always iterate.
func (s *SiteSettings) Normalize() {
	if s.About.Stats == nil {
		s.About.Stats = []AboutStat{}
	}
	if s.Navbar.Links == nil {
		s.Navbar.Links = []NavLink{}
	}
}

// SiteContent is everything the public site renders, served by GET /api/site.
type SiteContent struct {
	Profile        Profile         `json:"profile"`
	Hero           HeroSettings    `json:"hero"`
	About          AboutSettings   `json:"about"`
	Contact        ContactSettings `json:"contact"`
	Navbar         NavbarSettings  `json:"navbar"`
	Footer         FooterSettings  `json:"footer"`
	SectionAssets  []SectionAsset  `json:"sectionAssets"`
	Projects       []Project       `json:"projects"`
	Activities     []Activity      `json:"activities"`
	Organizations  []Organization  `json:"organizations"`
	Experiences    []Experience    `json:"experiences"`
	Skills         []SkillCategory `json:"skills"`
	Education      Education       `json:"education"`
	Certifications []Certification `json:"certifications"`
	Awards         []Award         `json:"awards"`
}

// AdminSession represents a logged-in admin session.
type AdminSession struct {
	ID          string    `json:"id"`
	GitHubID    int64     `json:"githubId"`
	GitHubLogin string    `json:"githubLogin"`
	AccessToken string    `json:"-"`
	CreatedAt   time.Time `json:"createdAt"`
	ExpiresAt   time.Time `json:"expiresAt"`
}

// --- Request/Response DTOs ---

// ReorderRequest lists ids in their new display order.
type ReorderRequest struct {
	IDs []int `json:"ids"`
}

// LoginResponse is returned after successful OAuth login.
type LoginResponse struct {
	Token string `json:"token"`
	User  struct {
		GitHubLogin string `json:"githubLogin"`
		AvatarURL   string `json:"avatarUrl"`
	} `json:"user"`
}

// CloudinarySignatureResponse is returned for presigned upload.
type CloudinarySignatureResponse struct {
	Signature    string `json:"signature"`
	Timestamp    int64  `json:"timestamp"`
	APIKey       string `json:"apiKey"`
	CloudName    string `json:"cloudName"`
	Folder       string `json:"folder"`
	ResourceType string `json:"resourceType"`
}

// ErrorResponse is a standard error payload.
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message,omitempty"`
}

// HealthResponse is the health check response.
type HealthResponse struct {
	Status string `json:"status"`
	Time   string `json:"time"`
}
