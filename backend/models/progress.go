package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Progress struct {
	ID             uuid.UUID      `json:"id" gorm:"type:uuid;primaryKey"`
	ChildID        uuid.UUID      `json:"child_id" gorm:"type:uuid;uniqueIndex;not null"`
	LettersLearned string         `json:"letters_learned" gorm:"type:text;default:''"` // comma-separated
	LettersTraced  string         `json:"letters_traced" gorm:"type:text;default:''"` // comma-separated
	QuizCorrect    int            `json:"quiz_correct" gorm:"default:0"`
	QuizTotal      int            `json:"quiz_total" gorm:"default:0"`
	Stars          int            `json:"stars" gorm:"default:0"`
	LastActiveAt   *time.Time     `json:"last_active_at" gorm:"index"`
	TotalDuration  int            `json:"total_duration" gorm:"default:0"` // total seconds spent learning
	CreatedAt      time.Time      `json:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at"`
	DeletedAt      gorm.DeletedAt `json:"-" gorm:"index"`
}

func (p *Progress) BeforeCreate(tx *gorm.DB) error {
	if p.ID == uuid.Nil {
		p.ID = uuid.New()
	}
	return nil
}

type QuizResult struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	ChildID   uuid.UUID `json:"child_id" gorm:"type:uuid;not null;index"`
	Letter    string    `json:"letter" gorm:"type:varchar(1);not null"`
	IsCorrect bool      `json:"is_correct" gorm:"not null"`
	CreatedAt time.Time `json:"created_at"`
}

func (q *QuizResult) BeforeCreate(tx *gorm.DB) error {
	if q.ID == uuid.Nil {
		q.ID = uuid.New()
	}
	return nil
}
