package handlers

import "strings"

// positiveOrNil turns a missing or non-positive id into NULL, so an unset
// media picker never trips a foreign key.
func positiveOrNil(id *int) *int {
	if id == nil || *id <= 0 {
		return nil
	}
	return id
}

// blankOrNil turns a missing or blank string into NULL.
func blankOrNil(s *string) *string {
	if s == nil || strings.TrimSpace(*s) == "" {
		return nil
	}
	return s
}
