package models

import (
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
	UniqueCode string         `json:"unique_code,omitempty" gorm:"index"` // deprecated: use parent_code instead
	Progress   *Progress      `json:"progress,omitempty" gorm:"foreignKey:ChildID"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`
}

func (c *Child) BeforeCreate(tx *gorm.DB) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	return nil
}
