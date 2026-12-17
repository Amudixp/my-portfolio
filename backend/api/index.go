// Package handler is the Vercel Go function that serves the whole API.
// vercel.json rewrites every path here; app.ServeHTTP restores the path.
package handler

import (
	"net/http"

	"github.com/Amudixp/portfolio-backend/app"
)

// Handler is the entry point Vercel calls for each request.
func Handler(w http.ResponseWriter, r *http.Request) {
	app.ServeHTTP(w, r)
}
