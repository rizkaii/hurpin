package models

import (
	"crypto/rand"
	"fmt"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Child struct {
	ID         uuid.UUID      `json:"id" gorm:"type:uuid;primaryKey"`
	ParentID   uuid.UUID      `json:"parent_id" gorm:"type:uuid;not null;index"`
	Name       string         `json:"name" gorm:"not null"`
	Age        int            `json:"age"`
	AvatarURL  string         `json:"avatar_url"`
	UniqueCode string         `json:"unique_code" gorm:"uniqueIndex;not null"`
	Progress   *Progress      `json:"progress,omitempty" gorm:"foreignKey:ChildID"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`
}

func (c *Child) BeforeCreate(tx *gorm.DB) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	if c.UniqueCode == "" {
		c.UniqueCode = generateUniqueCode()
	}
	return nil
}

// generateUniqueCode creates a 6-digit numeric code for child login
func generateUniqueCode() string {
	b := make([]byte, 3)
	rand.Read(b)
	code := (int(b[0])<<16 | int(b[1])<<8 | int(b[2])) % 1000000
	return fmt.Sprintf("%06d", code)
}
