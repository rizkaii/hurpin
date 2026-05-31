package database

import (
	"fmt"
	"log"

	"hurpin-backend/config"
	"hurpin-backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func Connect(cfg *config.Config) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBSSLMode,
	)

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	log.Println("Database connected successfully")
}

func Migrate() {
	err := DB.AutoMigrate(
		&models.User{},
		&models.Child{},
		&models.Progress{},
		&models.QuizResult{},
		&models.GameStat{},
		&models.AdventureProgress{},
	)
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Generate parent_code for existing users that don't have one
	DB.Exec("UPDATE users SET parent_code = LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0') WHERE parent_code = '' OR parent_code IS NULL")

	// Now enforce NOT NULL on parent_code
	DB.Exec("ALTER TABLE users ALTER COLUMN parent_code SET NOT NULL")

	// Remove NOT NULL constraint and unique index from children.unique_code (deprecated)
	DB.Exec("ALTER TABLE children ALTER COLUMN unique_code DROP NOT NULL")
	DB.Exec("DROP INDEX IF EXISTS idx_children_unique_code")
	DB.Exec("DROP INDEX IF EXISTS uni_children_unique_code")

	log.Println("Database migrated successfully")
}
