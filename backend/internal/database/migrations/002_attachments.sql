-- 002_attachments.sql
-- Media library, section-level attachment slots, and the content that used to
-- be hardcoded inside the React components (About gallery, Experience graph
-- nodes, section copy).

-- Media library: registry of every uploaded asset.
CREATE TABLE IF NOT EXISTS media (
    id          SERIAL PRIMARY KEY,
    public_id   VARCHAR(255) UNIQUE NOT NULL,
    url         VARCHAR(500) NOT NULL,
    filename    VARCHAR(255),
    mime_type   VARCHAR(100),
    bytes       INT,
    width       INT,
    height      INT,
    alt         VARCHAR(255),
    folder      VARCHAR(120),
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- One attachment per (section, slot). Section names mirror the public site:
-- hero, about, contact, navbar, profile. Slots are defined by the CMS.
CREATE TABLE IF NOT EXISTS section_assets (
    section     VARCHAR(40)  NOT NULL,
    slot        VARCHAR(40)  NOT NULL,
    media_id    INT REFERENCES media(id) ON DELETE SET NULL,
    url         VARCHAR(500),
    alt         VARCHAR(255),
    width       INT,
    height      INT,
    meta        JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (section, slot)
);

-- About: "Campus Life & Exposure" gallery (was an inline array in About.tsx).
CREATE TABLE IF NOT EXISTS activities (
    id            SERIAL PRIMARY KEY,
    category      VARCHAR(40)  NOT NULL DEFAULT 'Event',
    tag           VARCHAR(100),
    title         VARCHAR(300) NOT NULL,
    description   TEXT,
    date          VARCHAR(50),
    media_id      INT REFERENCES media(id) ON DELETE SET NULL,
    image_url     VARCHAR(500),
    width         INT,
    height        INT,
    display_order INT DEFAULT 0
);

-- Experience: organization nodes of the hub-and-spoke diagram.
CREATE TABLE IF NOT EXISTS organizations (
    id                VARCHAR(40) PRIMARY KEY,
    name              VARCHAR(300) NOT NULL,
    short_name        VARCHAR(200),
    media_id          INT REFERENCES media(id) ON DELETE SET NULL,
    logo_url          VARCHAR(500),
    x                 INT DEFAULT 0,
    y                 INT DEFAULT 0,
    size              INT DEFAULT 80,
    rotate            NUMERIC(5,2) DEFAULT 0,
    tooltip_placement VARCHAR(10),
    display_order     INT DEFAULT 0
);

-- Section copy and configuration that has no dedicated table.
CREATE TABLE IF NOT EXISTS site_settings (
    id         INT PRIMARY KEY DEFAULT 1,
    hero       JSONB NOT NULL DEFAULT '{}'::jsonb,
    about      JSONB NOT NULL DEFAULT '{}'::jsonb,
    contact    JSONB NOT NULL DEFAULT '{}'::jsonb,
    navbar     JSONB NOT NULL DEFAULT '{}'::jsonb,
    footer     JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Attachment columns on existing entities.
ALTER TABLE projects         ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE projects         ADD COLUMN IF NOT EXISTS object_position VARCHAR(40) DEFAULT 'center';
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS organization_id VARCHAR(40) REFERENCES organizations(id) ON DELETE SET NULL;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS start_year INT;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS start_month INT;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS end_year INT;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS end_month INT;
ALTER TABLE experiences      ADD COLUMN IF NOT EXISTS is_ongoing BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE certifications   ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE certifications   ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE awards            ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE awards            ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE skill_categories  ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE skill_categories  ADD COLUMN IF NOT EXISTS icon_url VARCHAR(500);
ALTER TABLE profile           ADD COLUMN IF NOT EXISTS media_id INT REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE profile           ADD COLUMN IF NOT EXISTS resume_media_id INT REFERENCES media(id) ON DELETE SET NULL;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_media_folder ON media(folder);
CREATE INDEX IF NOT EXISTS idx_media_created_at ON media(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_display_order ON activities(display_order);
CREATE INDEX IF NOT EXISTS idx_organizations_display_order ON organizations(display_order);
CREATE INDEX IF NOT EXISTS idx_section_assets_media_id ON section_assets(media_id);
CREATE INDEX IF NOT EXISTS idx_experiences_organization_id ON experiences(organization_id);
