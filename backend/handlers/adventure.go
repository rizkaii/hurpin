package handlers

import (
	"encoding/json"
	"strings"

	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type AdventureHandler struct{}

func NewAdventureHandler() *AdventureHandler {
	return &AdventureHandler{}
}

// LevelState mirrors the frontend LevelNode persisted shape.
type LevelState struct {
	ID     int    `json:"id"`
	Stars  int    `json:"stars"`
	Status string `json:"status"`
}

type AdventureProgressPayload struct {
	CurrentArea   string       `json:"current_area"`
	CurrentLevel  int          `json:"current_level"`
	TotalCrystals int          `json:"total_crystals"`
	TotalStars    int          `json:"total_stars"`
	TotalCoins    int          `json:"total_coins"`
	Character     string       `json:"character"`
	UnlockedAreas []string     `json:"unlocked_areas"`
	LevelStates   []LevelState `json:"level_states"`
}

// verifyChild ensures the child belongs to the authenticated parent.
// Returns the child id string and true when ownership is confirmed; otherwise
// it writes the error response and returns false.
func (h *AdventureHandler) verifyChild(c *fiber.Ctx) (string, bool) {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("childId")

	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
		return "", false
	}
	return childID, true
}

// Get returns the child's adventure progress. If none exists yet, it returns
// an empty (zero) progress so the frontend can fall back to defaults.
func (h *AdventureHandler) Get(c *fiber.Ctx) error {
	childID, ok := h.verifyChild(c)
	if !ok {
		return nil
	}

	var prog models.AdventureProgress
	if result := database.DB.Where("child_id = ?", childID).First(&prog); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress petualangan tidak ditemukan",
		})
	}

	return c.JSON(adventureToResponse(&prog))
}

// Update upserts the child's adventure progress.
func (h *AdventureHandler) Update(c *fiber.Ctx) error {
	childID, ok := h.verifyChild(c)
	if !ok {
		return nil
	}

	var req AdventureProgressPayload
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

	// Load existing or start a new record.
	var prog models.AdventureProgress
	if result := database.DB.Where("child_id = ?", childID).First(&prog); result.Error != nil {
		prog = models.AdventureProgress{ChildID: childUUID}
	}

	if req.CurrentArea != "" {
		prog.CurrentArea = req.CurrentArea
	}
	if req.CurrentLevel > 0 {
		prog.CurrentLevel = req.CurrentLevel
	}
	if req.Character != "" {
		prog.Character = req.Character
	}
	// Totals are monotonic: never let a stale client lower a saved value.
	if req.TotalCrystals > prog.TotalCrystals {
		prog.TotalCrystals = req.TotalCrystals
	}
	if req.TotalStars > prog.TotalStars {
		prog.TotalStars = req.TotalStars
	}
	if req.TotalCoins > prog.TotalCoins {
		prog.TotalCoins = req.TotalCoins
	}

	if len(req.UnlockedAreas) > 0 {
		prog.UnlockedAreas = strings.Join(req.UnlockedAreas, ",")
	}
	if len(req.LevelStates) > 0 {
		if encoded, err := encodeLevelStates(req.LevelStates); err == nil {
			prog.LevelStates = encoded
		}
	}

	if err := database.DB.Save(&prog).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menyimpan progress petualangan",
		})
	}

	return c.JSON(adventureToResponse(&prog))
}

// Reset clears the child's adventure progress back to defaults.
func (h *AdventureHandler) Reset(c *fiber.Ctx) error {
	childID, ok := h.verifyChild(c)
	if !ok {
		return nil
	}

	var prog models.AdventureProgress
	if result := database.DB.Where("child_id = ?", childID).First(&prog); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Progress petualangan tidak ditemukan",
		})
	}

	prog.CurrentArea = "hutan-huruf"
	prog.CurrentLevel = 1
	prog.TotalCrystals = 0
	prog.TotalStars = 0
	prog.TotalCoins = 0
	prog.Character = "luma"
	prog.UnlockedAreas = "hutan-huruf"
	prog.LevelStates = ""

	database.DB.Save(&prog)

	return c.JSON(fiber.Map{
		"message": "Progress petualangan berhasil direset",
	})
}

func adventureToResponse(prog *models.AdventureProgress) fiber.Map {
	return fiber.Map{
		"current_area":   prog.CurrentArea,
		"current_level":  prog.CurrentLevel,
		"total_crystals": prog.TotalCrystals,
		"total_stars":    prog.TotalStars,
		"total_coins":    prog.TotalCoins,
		"character":      prog.Character,
		"unlocked_areas": splitNonEmpty(prog.UnlockedAreas),
		"level_states":   decodeLevelStates(prog.LevelStates),
		"updated_at":     prog.UpdatedAt,
	}
}

// encodeLevelStates serializes level states to a compact JSON string.
func encodeLevelStates(states []LevelState) (string, error) {
	b, err := json.Marshal(states)
	if err != nil {
		return "", err
	}
	return string(b), nil
}

// decodeLevelStates parses the stored JSON string back into a slice.
// Returns an empty slice for empty/malformed input so the response is always
// a valid JSON array.
func decodeLevelStates(raw string) []LevelState {
	if strings.TrimSpace(raw) == "" {
		return []LevelState{}
	}
	var states []LevelState
	if err := json.Unmarshal([]byte(raw), &states); err != nil {
		return []LevelState{}
	}
	return states
}
