package handlers

import (
	"strings"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// ProgressHandler groups all progress-related endpoints. Methods are split
// across multiple files in this package by concern:
//
//   - progress.go         core progress (Get/Update/Reset/Heartbeat)
//   - progress_quiz.go    quiz tracking
//   - progress_game_stat.go per-game stats
type ProgressHandler struct{}

func NewProgressHandler() *ProgressHandler {
	return &ProgressHandler{}
}

// validGameKeys maps allowed game identifiers to their display labels.
var validGameKeys = map[string]string{
	"lengkapi":  "Lengkapi Kata",
	"tebak":     "Tebak Huruf",
	"gelembung": "Hitung Gelembung",
	"kereta":    "Kereta Suku Kata",
}

// gameOrder is the canonical ordering used when returning game stats so the
// frontend can render them deterministically.
var gameOrder = []string{"lengkapi", "tebak", "gelembung", "kereta"}

// verifyChildOwnership confirms the child id from the URL belongs to the
// authenticated parent. On failure it writes the error response and returns
// (childID, false); callers should `return nil` immediately.
func (h *ProgressHandler) verifyChildOwnership(c *fiber.Ctx) (string, bool) {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		_ = c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
		return "", false
	}
	return childID, true
}

// splitNonEmpty splits a comma-joined string while preserving an empty slice
// for empty input (rather than the [""] that strings.Split would return).
func splitNonEmpty(s string) []string {
	if s == "" {
		return []string{}
	}
	return strings.Split(s, ",")
}
