package handlers

import (
	"strings"
	"time"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
)

// UpdateProgressRequest is the payload accepted by PUT /children/:childId/progress.
type UpdateProgressRequest struct {
	LettersLearned []string `json:"letters_learned"`
	LettersTraced  []string `json:"letters_traced"`
	NumbersTraced  []string `json:"numbers_traced"`
	QuizCorrect    int      `json:"quiz_correct"`
	QuizTotal      int      `json:"quiz_total"`
	Stars          int      `json:"stars"`
	Duration       int      `json:"duration"` // session duration in seconds to add
}

// Get returns the child's current learning progress.
func (h *ProgressHandler) Get(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	return c.JSON(progressToResponse(&progress))
}

// Update overwrites the progress fields with the values from the request body.
// Duration is additive; the rest are replacements.
func (h *ProgressHandler) Update(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var req UpdateProgressRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	var progress models.Progress
	if err := database.DB.Where("child_id = ?", childID).First(&progress).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	// Only overwrite if the client actually sent data.
	// An empty slice means "no change" — never wipe existing progress.
	if len(req.LettersLearned) > 0 {
		progress.LettersLearned = strings.Join(req.LettersLearned, ",")
	}
	if len(req.LettersTraced) > 0 {
		progress.LettersTraced = strings.Join(req.LettersTraced, ",")
	}
	if len(req.NumbersTraced) > 0 {
		progress.NumbersTraced = strings.Join(req.NumbersTraced, ",")
	}
	if req.QuizTotal > 0 {
		progress.QuizCorrect = req.QuizCorrect
		progress.QuizTotal = req.QuizTotal
	}
	if req.Stars > 0 {
		progress.Stars = req.Stars
	}

	now := time.Now()
	progress.LastActiveAt = &now

	if req.Duration > 0 {
		progress.TotalDuration += req.Duration
	}

	if err := database.DB.Save(&progress).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan progress",
		})
	}

	return c.JSON(fiber.Map{
		"message":         "Progress berhasil diupdate",
		"letters_learned": req.LettersLearned,
		"letters_traced":  req.LettersTraced,
		"numbers_traced":  req.NumbersTraced,
		"quiz_correct":    progress.QuizCorrect,
		"quiz_total":      progress.QuizTotal,
		"stars":           progress.Stars,
		"last_active_at":  progress.LastActiveAt,
		"total_duration":  progress.TotalDuration,
	})
}

// Reset clears all progress fields and quiz history for the child.
func (h *ProgressHandler) Reset(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	progress.LettersLearned = ""
	progress.LettersTraced = ""
	progress.QuizCorrect = 0
	progress.QuizTotal = 0
	progress.Stars = 0
	progress.TotalDuration = 0
	progress.LastActiveAt = nil

	if err := database.DB.Save(&progress).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal mereset progress",
		})
	}

	// Also delete quiz history for this child.
	database.DB.Where("child_id = ?", childID).Delete(&models.QuizResult{})

	return c.JSON(fiber.Map{"message": "Progress berhasil direset"})
}

// Heartbeat records that the child is still active without rewriting all
// progress fields. It opportunistically increments TotalDuration based on the
// time delta from the previous heartbeat (capped at 2 minutes to avoid
// counting idle/background gaps).
//
// Hard cap: TotalDuration is never allowed to exceed 10 hours per day
// (36000 seconds) × 365 days = 13,140,000 seconds total. Values above this
// are almost certainly caused by a stuck client and are silently clamped.
func (h *ProgressHandler) Heartbeat(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	now := time.Now()
	if progress.LastActiveAt != nil {
		elapsed := now.Sub(*progress.LastActiveAt)
		// Only count if the gap is between 1 second and 2 minutes (120 s).
		// Gaps larger than 2 min mean the child was idle / tab was background.
		if elapsed.Seconds() >= 1 && elapsed.Seconds() <= 120 {
			progress.TotalDuration += int(elapsed.Seconds())
		}
	}
	progress.LastActiveAt = &now

	// Sanity cap: never exceed 10 h/day × 365 days
	const maxReasonable = 10 * 3600 * 365
	if progress.TotalDuration > maxReasonable {
		progress.TotalDuration = maxReasonable
	}

	if err := database.DB.Save(&progress).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal merekam aktivitas",
		})
	}

	return c.JSON(fiber.Map{
		"message":        "Heartbeat recorded",
		"last_active_at": progress.LastActiveAt,
		"total_duration": progress.TotalDuration,
	})
}

// progressToResponse converts the ORM model to the JSON shape the API exposes.
func progressToResponse(p *models.Progress) fiber.Map {
	return fiber.Map{
		"id":              p.ID,
		"child_id":        p.ChildID,
		"letters_learned": splitNonEmpty(p.LettersLearned),
		"letters_traced":  splitNonEmpty(p.LettersTraced),
		"numbers_traced":  splitNonEmpty(p.NumbersTraced),
		"quiz_correct":    p.QuizCorrect,
		"quiz_total":      p.QuizTotal,
		"stars":           p.Stars,
		"last_active_at":  p.LastActiveAt,
		"total_duration":  p.TotalDuration,
		"updated_at":      p.UpdatedAt,
	}
}
