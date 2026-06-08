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
	NumbersTraced  string         `json:"numbers_traced" gorm:"type:text;default:''"` // comma-separated digits 0-9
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

// GameStat tracks per-game progress for a child so each game's activity
// (Lengkapi Kata, Tebak Huruf, Hitung Gelembung, Kereta Suku Kata, ...)
// can be shown separately in the parent dashboard.
type GameStat struct {
	ID              uuid.UUID  `json:"id" gorm:"type:uuid;primaryKey"`
	ChildID         uuid.UUID  `json:"child_id" gorm:"type:uuid;not null;index:idx_child_game,unique"`
	GameKey         string     `json:"game_key" gorm:"type:varchar(32);not null;index:idx_child_game,unique"`
	Correct         int        `json:"correct" gorm:"default:0"`
	Total           int        `json:"total" gorm:"default:0"`
	BestScore       int        `json:"best_score" gorm:"default:0"`
	// SessionProgress menyimpan posisi terakhir dalam sesi (soal/ronde/kata ke-N).
	// Di-reset ke 0 saat sesi selesai, sehingga sesi berikutnya mulai dari awal.
	// Hanya relevan untuk tema games; game lain biarkan 0.
	SessionProgress int        `json:"session_progress" gorm:"default:0"`
	// Plays = berapa kali sesi selesai dimainkan (dikirim dari client saat game over).
	// Wins  = berapa kali sesi dimenangkan (≥ 1 bintang / passed threshold).
	Plays           int        `json:"plays" gorm:"default:0"`
	Wins            int        `json:"wins" gorm:"default:0"`
	LastPlayedAt    *time.Time `json:"last_played_at"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (g *GameStat) BeforeCreate(tx *gorm.DB) error {
	if g.ID == uuid.Nil {
		g.ID = uuid.New()
	}
	return nil
}
