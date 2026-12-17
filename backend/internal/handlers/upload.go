package handlers

import (
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/config"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// UploadHandler handles Cloudinary presigned URL generation.
type UploadHandler struct {
	cfg *config.Config
}

// NewUploadHandler creates a new UploadHandler.
func NewUploadHandler(cfg *config.Config) *UploadHandler {
	return &UploadHandler{cfg: cfg}
}

// GenerateSignature creates a Cloudinary upload signature. The CMS uploads the
// file straight to Cloudinary with it, so the bytes never pass through the API.
func (h *UploadHandler) GenerateSignature(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Folder       string `json:"folder"`
		ResourceType string `json:"resourceType"`
	}
	if r.Body != nil {
		_ = json.NewDecoder(r.Body).Decode(&req)
	}

	folder := sanitizeFolder(req.Folder)
	resourceType := "image"
	if req.ResourceType == "raw" {
		resourceType = "raw"
	}

	timestamp := time.Now().Unix()

	// Only the parameters the CMS sends to Cloudinary are signed. The resource
	// type is part of the upload URL, not a signed parameter.
	params := map[string]string{
		"folder":    folder,
		"timestamp": strconv.FormatInt(timestamp, 10),
	}

	resp := models.CloudinarySignatureResponse{
		Signature:    generateCloudinarySignature(params, h.cfg.CloudinaryAPISecret),
		Timestamp:    timestamp,
		APIKey:       h.cfg.CloudinaryAPIKey,
		CloudName:    h.cfg.CloudinaryCloudName,
		Folder:       folder,
		ResourceType: resourceType,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

// generateCloudinarySignature signs upload parameters the way Cloudinary
// verifies them by default: sha1 of the params sorted by key, joined as
// key=value with "&", followed by the API secret.
func generateCloudinarySignature(params map[string]string, apiSecret string) string {
	keys := make([]string, 0, len(params))
	for k := range params {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	parts := make([]string, 0, len(keys))
	for _, k := range keys {
		parts = append(parts, fmt.Sprintf("%s=%s", k, params[k]))
	}

	hash := sha1.Sum([]byte(strings.Join(parts, "&") + apiSecret))
	return hex.EncodeToString(hash[:])
}

// sanitizeFolder keeps only characters that are safe in a Cloudinary folder
// path (letters, digits, "-", "_" and "/"), drops leading and trailing
// slashes, and falls back to "portfolio" when nothing is left.
func sanitizeFolder(folder string) string {
	var b strings.Builder
	for _, c := range folder {
		switch {
		case c >= 'a' && c <= 'z', c >= 'A' && c <= 'Z', c >= '0' && c <= '9',
			c == '-', c == '_', c == '/':
			b.WriteRune(c)
		}
	}

	cleaned := strings.Trim(b.String(), "/")
	if cleaned == "" {
		return "portfolio"
	}
	return cleaned
}
