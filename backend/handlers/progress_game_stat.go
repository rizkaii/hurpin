package handlers

import (
	"time"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// RecordGameStatRequest is the payload accepted by POST /game-stat.
type RecordGameStatRequest struct {
	GameKey         string `json:"game_key"`
	IsCorrect       bool   `json:"is_correct"`
	Score           int    `json:"score"`            // current game score; best score is kept
	SessionProgress int    `json:"session_progress"` // posisi sesi (soal/ronde/kata ke-N), 0 = reset
	IsSessionEnd    bool   `json:"is_session_end"`   // true saat sesi selesai (game over) → increment Plays
	IsWin           bool   `json:"is_win"`           // true saat sesi menang (≥1 bintang) → increment Wins
}

// RecordGameStat upserts per-game progress for a child. Total/correct counts
// accumulate across plays and BestScore is monotonic.
func (h *ProgressHandler) RecordGameStat(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var req RecordGameStatRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	if _, ok := validGameKeys[req.GameKey]; !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Game tidak dikenali",
		})
	}

	childUUID, err := uuid.Parse(childID)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "ID anak tidak valid",
		})
	}

	var stat models.GameStat
	result := database.DB.Where("child_id = ? AND game_key = ?", childUUID, req.GameKey).First(&stat)
	if result.Error != nil {
		stat = models.GameStat{
			ChildID: childUUID,
			GameKey: req.GameKey,
		}
	}

	if req.IsSessionEnd {
		// Akhir sesi: increment plays/wins, update best_score (bintang terbaik), reset session_progress
		stat.Plays++
		if req.IsWin {
			stat.Wins++
		}
		// Score di request = earnedStars sesi ini; best_score menyimpan bintang terbaik
		if req.Score > stat.BestScore {
			stat.BestScore = req.Score
		}
		stat.SessionProgress = 0
	} else {
		// Per-jawaban: akkumulasi correct/total
		stat.Total++
		if req.IsCorrect {
			stat.Correct++
		}
		stat.SessionProgress = req.SessionProgress
	}

	now := time.Now()
	stat.LastPlayedAt = &now

	if err := database.DB.Save(&stat).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan statistik game",
		})
	}

	return c.JSON(fiber.Map{
		"message":          "Game stat recorded",
		"game_key":         stat.GameKey,
		"correct":          stat.Correct,
		"total":            stat.Total,
		"best_score":       stat.BestScore,
		"session_progress": stat.SessionProgress,
		"plays":            stat.Plays,
		"wins":             stat.Wins,
		"last_played_at":   stat.LastPlayedAt,
	})
}

// GetGameStats returns all per-game stats for a child in a stable order. Games
// the child has never played still appear with zeroed counts so the dashboard
// can render a complete grid.
func (h *ProgressHandler) GetGameStats(c *fiber.Ctx) error {
	childID, ok := h.verifyChildOwnership(c)
	if !ok {
		return nil
	}

	var stats []models.GameStat
	database.DB.Where("child_id = ?", childID).Find(&stats)

	byKey := make(map[string]models.GameStat, len(stats))
	for _, s := range stats {
		byKey[s.GameKey] = s
	}

	data := make([]fiber.Map, 0, len(GameOrder))
	for _, key := range GameOrder {
		entry := fiber.Map{
			"game_key":         key,
			"label":            validGameKeys[key],
			"correct":          0,
			"total":            0,
			"best_score":       0,
			"session_progress": 0,
			"plays":            0,
			"wins":             0,
			"last_played_at":   nil,
		}
		if s, ok := byKey[key]; ok {
			entry["correct"]          = s.Correct
			entry["total"]            = s.Total
			entry["best_score"]       = s.BestScore
			entry["session_progress"] = s.SessionProgress
			entry["plays"]            = s.Plays
			entry["wins"]             = s.Wins
			entry["last_played_at"]   = s.LastPlayedAt
		}
		data = append(data, entry)
	}

	return c.JSON(fiber.Map{"data": data})
}
