package handlers

import (
	"strconv"
	"time"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// RecordQuizRequest is the payload accepted by POST /quiz.
type RecordQuizRequest struct {
	Letter    string `json:"letter"`
	IsCorrect bool   `json:"is_correct"`
}

// RecordQuiz appends a quiz result and updates aggregate counters. Stars are
// awarded only on correct answers (+2 each).
func (h *ProgressHandler) RecordQuiz(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var req RecordQuizRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	childUUID, err := uuid.Parse(childID)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "ID anak tidak valid",
		})
	}

	quizResult := models.QuizResult{
		ChildID:   childUUID,
		Letter:    req.Letter,
		IsCorrect: req.IsCorrect,
	}
	if err := database.DB.Create(&quizResult).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan hasil quiz",
		})
	}

	var progress models.Progress
	if err := database.DB.Where("child_id = ?", childID).First(&progress).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress tidak ditemukan",
		})
	}

	progress.QuizTotal++
	if req.IsCorrect {
		progress.QuizCorrect++
		progress.Stars += 2
	}
	now := time.Now()
	progress.LastActiveAt = &now

	if err := database.DB.Save(&progress).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan progress",
		})
	}

	return c.JSON(fiber.Map{
		"message":      "Quiz result recorded",
		"is_correct":   req.IsCorrect,
		"total_stars":  progress.Stars,
		"quiz_correct": progress.QuizCorrect,
		"quiz_total":   progress.QuizTotal,
	})
}

// GetQuizHistory returns paginated quiz results for the child, newest first.
// Pagination is bounded so a malicious client can't request unbounded pages.
func (h *ProgressHandler) GetQuizHistory(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	page, _ := strconv.Atoi(c.Query("page", "1"))
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 50
	}
	offset := (page - 1) * limit

	var total int64
	database.DB.Model(&models.QuizResult{}).Where("child_id = ?", childID).Count(&total)

	var results []models.QuizResult
	database.DB.
		Where("child_id = ?", childID).
		Order("created_at desc").
		Offset(offset).
		Limit(limit).
		Find(&results)

	return c.JSON(fiber.Map{
		"data":  results,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}
