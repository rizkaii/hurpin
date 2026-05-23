package handlers

import (
	"hurpin-backend/database"
	"hurpin-backend/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type ChildHandler struct{}

func NewChildHandler() *ChildHandler {
	return &ChildHandler{}
}

type CreateChildRequest struct {
	Name string `json:"name"`
	Age  int    `json:"age"`
}

func (h *ChildHandler) Create(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)

	var req CreateChildRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Request tidak valid",
		})
	}

	if req.Name == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Nama anak harus diisi",
		})
	}

	child := models.Child{
		ParentID: parentID,
		Name:     req.Name,
		Age:      req.Age,
	}

	if result := database.DB.Create(&child); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Gagal menambahkan anak",
		})
	}

	// Create initial progress record
	progress := models.Progress{
		ChildID: child.ID,
	}
	database.DB.Create(&progress)

	return c.Status(fiber.StatusCreated).JSON(child)
}

func (h *ChildHandler) GetAll(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)

	var children []models.Child
	database.DB.Where("parent_id = ?", parentID).Preload("Progress").Find(&children)

	return c.JSON(children)
}

func (h *ChildHandler) GetOne(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("id")

	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).Preload("Progress").First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	return c.JSON(child)
}

func (h *ChildHandler) Delete(c *fiber.Ctx) error {
	parentID := c.Locals("userID").(uuid.UUID)
	childID := c.Params("id")

	var child models.Child
	if result := database.DB.Where("id = ? AND parent_id = ?", childID, parentID).First(&child); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error": "Anak tidak ditemukan",
		})
	}

	database.DB.Delete(&child)

	return c.JSON(fiber.Map{
		"message": "Berhasil dihapus",
	})
}
