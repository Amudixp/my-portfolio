// Package app builds the HTTP API once per process so it can be served from a
// serverless function (see api/index.go) as well as from cmd/server.
package app

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/Amudixp/portfolio-backend/internal/config"
	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/router"
)

// pathParam carries the original request path when a rewrite sends every
// request to a single function (see vercel.json).
const pathParam = "__path"

var (
	mu      sync.Mutex
	handler http.Handler
)

// Handler returns the API handler, connecting to the database and running
// migrations on first use. A failed start is retried on the next request
// instead of leaving the instance broken until it is recycled.
func Handler() (http.Handler, error) {
	mu.Lock()
	defer mu.Unlock()

	if handler != nil {
		return handler, nil
	}

	cfg, err := config.Load()
	if err != nil {
		return nil, fmt.Errorf("load config: %w", err)
	}

	db, err := database.New(cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("connect database: %w", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	if err := db.RunMigrations(ctx); err != nil {
		db.Close()
		return nil, fmt.Errorf("run migrations: %w", err)
	}

	handler = router.Setup(db, cfg)
	return handler, nil
}

// ServeHTTP restores the original path from the rewrite, then serves the
// request with the shared API handler.
func ServeHTTP(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	if original := query.Get(pathParam); original != "" {
		query.Del(pathParam)
		r.URL.Path = original
		r.URL.RawPath = ""
		r.URL.RawQuery = query.Encode()
		r.RequestURI = r.URL.RequestURI()
	}

	h, err := Handler()
	if err != nil {
		log.Printf("api start failed: %v", err)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusServiceUnavailable)
		w.Write([]byte(`{"error":"service unavailable"}`))
		return
	}

	h.ServeHTTP(w, r)
}
