package database

import (
	"fmt"
	"log"
	"time"

	"hurpin-backend/config"
	"hurpin-backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Connect(cfg *config.Config) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBSSLMode,
	)

	// Custom logger: raise slow SQL threshold to 5s during startup migration
	// Docker Desktop Windows has higher latency on information_schema queries —
	// this is expected and only happens once at startup (AutoMigrate).
	gormLogger := logger.Default.LogMode(logger.Warn)
	_ = gormLogger // suppress unused warning if reassigned

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.New(
			log.Default(),
			logger.Config{
				SlowThreshold:             5 * time.Second, // only warn if > 5s (migration queries on Docker Windows are normally 200ms-1.5s)
				LogLevel:                  logger.Warn,
				IgnoreRecordNotFoundError: true,
				Colorful:                  false,
			},
		),
	})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Configure connection pool for better throughput and reliability.
	// These values are conservative for a development/small-scale deployment.
	sqlDB, err := DB.DB()
	if err != nil {
		log.Fatalf("Failed to get underlying sql.DB: %v", err)
	}
	sqlDB.SetMaxOpenConns(25)              // max parallel connections
	sqlDB.SetMaxIdleConns(10)              // keep idle connections warm
	sqlDB.SetConnMaxLifetime(5 * time.Minute) // recycle stale connections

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
