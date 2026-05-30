package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// AdventureProgress stores a child's progress in the "Petualangan Literasi"
// adventure game (areas like Hutan Huruf, Sungai Suku Kata, etc.).
//
// Per-level state (stars + lock status) is stored as a JSON string in
// LevelStates so the level layout can evolve without schema changes.
// UnlockedAreas is stored comma-separated.
type AdventureProgress struct {
	ID            uuid.UUID      `json:"id" gorm:"type:uuid;primaryKey"`
	ChildID       uuid.UUID      `json:"child_id" gorm:"type:uuid;uniqueIndex;not null"`
	CurrentArea   string         `json:"current_area" gorm:"type:varchar(64);default:'hutan-huruf'"`
	CurrentLevel  int            `json:"current_level" gorm:"default:1"`
	TotalCrystals int            `json:"total_crystals" gorm:"default:0"`
	TotalStars    int            `json:"total_stars" gorm:"default:0"`
	TotalCoins    int            `json:"total_coins" gorm:"default:0"`
	Character     string         `json:"character" gorm:"type:varchar(16);default:'luma'"`
	UnlockedAreas string         `json:"unlocked_areas" gorm:"type:text;default:''"` // comma-separated area ids
	LevelStates   string         `json:"level_states" gorm:"type:text;default:''"`   // JSON: [{id,stars,status}]
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `json:"-" gorm:"index"`
}

func (a *AdventureProgress) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}
