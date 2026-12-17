package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/Amudixp/portfolio-backend/internal/database"
	"github.com/Amudixp/portfolio-backend/internal/models"
)

// reorderTables lists the tables whose rows can be ordered by dragging.
// The whitelist keeps the table name interpolation in the SQL statement safe.
var reorderTables = map[string]bool{
	"projects":         true,
	"experiences":      true,
	"skill_categories": true,
	"activities":       true,
	"certifications":   true,
	"awards":           true,
	"organizations":    true,
}

// reorderByID rewrites the display_order of the given table following the
// order of the submitted ids. One request replaces the previous behaviour of
// firing a PUT per row, which could leave the list half-saved on failure.
func reorderByID(w http.ResponseWriter, r *http.Request, db *database.DB, table string) {
	if !reorderTables[table] {
		http.Error(w, `{"error":"unsupported collection"}`, http.StatusBadRequest)
		return
	}

	var req models.ReorderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	if len(req.IDs) == 0 {
		http.Error(w, `{"error":"ids are required"}`, http.StatusBadRequest)
		return
	}

	ctx := r.Context()
	tx, err := db.Pool.Begin(ctx)
	if err != nil {
		http.Error(w, `{"error":"failed to start transaction"}`, http.StatusInternalServerError)
		return
	}
	defer tx.Rollback(ctx)

	stmt := fmt.Sprintf("UPDATE %s SET display_order = $1 WHERE id = $2", table)
	for index, id := range req.IDs {
		if _, err := tx.Exec(ctx, stmt, index, id); err != nil {
			http.Error(w, `{"error":"failed to reorder items"}`, http.StatusInternalServerError)
			return
		}
	}

	if err := tx.Commit(ctx); err != nil {
		http.Error(w, `{"error":"failed to save order"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"message": "order updated", "ids": req.IDs})
}

// reorderByIDParam is a variant of reorderByID for tables that use a text
// primary key.
func reorderByIDParam(w http.ResponseWriter, r *http.Request, db *database.DB, table, keyColumn string) {
	if !reorderTables[table] {
		http.Error(w, `{"error":"unsupported collection"}`, http.StatusBadRequest)
		return
	}

	var req struct {
		IDs []string `json:"ids"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	if len(req.IDs) == 0 {
		http.Error(w, `{"error":"ids are required"}`, http.StatusBadRequest)
		return
	}

	ctx := r.Context()
	tx, err := db.Pool.Begin(ctx)
	if err != nil {
		http.Error(w, `{"error":"failed to start transaction"}`, http.StatusInternalServerError)
		return
	}
	defer tx.Rollback(ctx)

	stmt := fmt.Sprintf("UPDATE %s SET display_order = $1 WHERE %s = $2", table, keyColumn)
	for index, id := range req.IDs {
		if _, err := tx.Exec(ctx, stmt, index, id); err != nil {
			http.Error(w, `{"error":"failed to reorder items"}`, http.StatusInternalServerError)
			return
		}
	}

	if err := tx.Commit(ctx); err != nil {
		http.Error(w, `{"error":"failed to save order"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"message": "order updated", "ids": req.IDs})
}
