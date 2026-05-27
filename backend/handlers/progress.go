package handlers

import (
	"strconv"
	"strings"
	"time"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type ProgressHandler struct{}

func NewProgressHandler() *ProgressHandler {
	return &ProgressHandler{}
}

type UpdateProgressRequest struct {
	LettersLearned []string `json:"letters_learned"`
	LettersTraced  []string `json:"letters_traced"`
	QuizCorrect    int      `json:"quiz_correct"`
	QuizTotal      int      `json:"quiz_total"`
	Stars          int      `json:"stars"`
	Duration       int      `json:"duration"` // session duration in seconds to add
}

type RecordQuizRequest struct {
	Letter    string `json:"letter"`
	IsCorrect bool   `json:"is_correct"`
}

func (h *ProgressHandler) Get(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	return c.JSON(fiber.Map{
		"id":              progress.ID,
		"child_id":        progress.ChildID,
		"letters_learned": splitNonEmpty(progress.LettersLearned),
		"letters_traced":  splitNonEmpty(progress.LettersTraced),
		"quiz_correct":    progress.QuizCorrect,
		"quiz_total":      progress.QuizTotal,
		"stars":           progress.Stars,
		"last_active_at":  progress.LastActiveAt,
		"total_duration":  progress.TotalDuration,
		"updated_at":      progress.UpdatedAt,
	})
}

func (h *ProgressHandler) Update(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	var req UpdateProgressRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	var progress models.Progress
	database.DB.Where("child_id = ?", childID).First(&progress)

	progress.LettersLearned = strings.Join(req.LettersLearned, ",")
	progress.LettersTraced = strings.Join(req.LettersTraced, ",")
	progress.QuizCorrect = req.QuizCorrect
	progress.QuizTotal = req.QuizTotal
	progress.Stars = req.Stars

	now := time.Now()
	progress.LastActiveAt = &now

	if req.Duration > 0 {
		progress.TotalDuration += req.Duration
	}

	database.DB.Save(&progress)

	return c.JSON(fiber.Map{
		"message":         "Progress berhasil diupdate",
		"letters_learned": req.LettersLearned,
		"letters_traced":  req.LettersTraced,
		"quiz_correct":    progress.QuizCorrect,
		"quiz_total":      progress.QuizTotal,
		"stars":           progress.Stars,
		"last_active_at":  progress.LastActiveAt,
		"total_duration":  progress.TotalDuration,
	})
}

func (h *ProgressHandler) Reset(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	// Reset all progress fields
	progress.LettersLearned = ""
	progress.LettersTraced = ""
	progress.QuizCorrect = 0
	progress.QuizTotal = 0
	progress.Stars = 0
	progress.TotalDuration = 0
	progress.LastActiveAt = nil

	database.DB.Save(&progress)

	// Also delete quiz history for this child
	database.DB.Where("child_id = ?", childID).Delete(&models.QuizResult{})

	return c.JSON(fiber.Map{
		"message": "Progress berhasil direset",
	})
}

func (h *ProgressHandler) RecordQuiz(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	var req RecordQuizRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	childUUID, _ := uuid.Parse(childID)

	// Record quiz result
	quizResult := models.QuizResult{
		ChildID:   childUUID,
		Letter:    req.Letter,
		IsCorrect: req.IsCorrect,
	}
	database.DB.Create(&quizResult)

	// Update progress
	var progress models.Progress
	database.DB.Where("child_id = ?", childID).First(&progress)
	progress.QuizTotal++
	if req.IsCorrect {
		progress.QuizCorrect++
		progress.Stars += 2
	}

	now := time.Now()
	progress.LastActiveAt = &now

	database.DB.Save(&progress)

	return c.JSON(fiber.Map{
		"message":      "Quiz result recorded",
		"is_correct":   req.IsCorrect,
		"total_stars":  progress.Stars,
		"quiz_correct": progress.QuizCorrect,
		"quiz_total":   progress.QuizTotal,
	})
}

func (h *ProgressHandler) GetQuizHistory(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	// Pagination params
	page, _ := strconv.Atoi(c.Query("page", "1"))
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 50
	}
	offset := (page - 1) * limit

	// Get total count
	var total int64
	database.DB.Model(&models.QuizResult{}).Where("child_id = ?", childID).Count(&total)

	// Get paginated results
	var results []models.QuizResult
	database.DB.Where("child_id = ?", childID).Order("created_at desc").Offset(offset).Limit(limit).Find(&results)

	return c.JSON(fiber.Map{
		"data":  results,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// Heartbeat endpoint for child device to report activity without full sync
func (h *ProgressHandler) Heartbeat(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	// Verify child belongs to parent
	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	var progress models.Progress
	if result := database.DB.Where("child_id = ?", childID).First(&progress); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	now := time.Now()

	// Add duration if last_active_at was recent (within 5 minutes)
	if progress.LastActiveAt != nil {
		elapsed := now.Sub(*progress.LastActiveAt)
		if elapsed.Seconds() > 0 && elapsed.Minutes() <= 5 {
			progress.TotalDuration += int(elapsed.Seconds())
		}
	}

	progress.LastActiveAt = &now
	database.DB.Save(&progress)

	return c.JSON(fiber.Map{
		"message":        "Heartbeat recorded",
		"last_active_at": progress.LastActiveAt,
		"total_duration": progress.TotalDuration,
	})
}

func splitNonEmpty(s string) []string {
	if s == "" {
		return []string{}
	}
	return strings.Split(s, ",")
}
