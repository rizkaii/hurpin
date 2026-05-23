package handlers

import (
	"strings"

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

	database.DB.Save(&progress)

	return c.JSON(fiber.Map{
		"message":         "Progress berhasil diupdate",
		"letters_learned": req.LettersLearned,
		"letters_traced":  req.LettersTraced,
		"quiz_correct":    progress.QuizCorrect,
		"quiz_total":      progress.QuizTotal,
		"stars":           progress.Stars,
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

	var results []models.QuizResult
	database.DB.Where("child_id = ?", childID).Order("created_at desc").Limit(50).Find(&results)

	return c.JSON(results)
}

func splitNonEmpty(s string) []string {
	if s == "" {
		return []string{}
	}
	return strings.Split(s, ",")
}
