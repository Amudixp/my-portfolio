package handlers

import "testing"

func TestGenerateCloudinarySignature(t *testing.T) {
	params := map[string]string{
		"folder":    "portfolio",
		"timestamp": "1700000000",
	}

	// Cloudinary verifies sha1(sorted_params + api_secret).
	want := "5c248b62d48cede0c8f132f6efa6539b7acc65e5"
	if got := generateCloudinarySignature(params, "my-secret"); got != want {
		t.Fatalf("signature = %q, want %q", got, want)
	}
}

func TestSanitizeFolder(t *testing.T) {
	cases := map[string]string{
		"portfolio/projects":      "portfolio/projects",
		"../../etc":               "etc",
		"portfolio/../secret":     "portfolio//secret",
		"":                        "portfolio",
		"portfolio-media":         "portfolio-media",
		"portfolio/projects/2026": "portfolio/projects/2026",
		"portfolio;drop":          "portfoliodrop",
	}

	for input, want := range cases {
		if got := sanitizeFolder(input); got != want {
			t.Errorf("sanitizeFolder(%q) = %q, want %q", input, got, want)
		}
	}
}
