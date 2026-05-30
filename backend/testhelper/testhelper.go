// Package testhelper provides shared test utilities. Test helpers live in
// their own package (rather than a _test.go file) so they can be imported by
// tests across multiple packages.
package testhelper

import (
	"testing"

	"hurpin-backend/config"
	"hurpin-backend/database"
	"hurpin-backend/models"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// NewTestDB returns a fresh in-memory SQLite database with the full schema
// migrated. It also assigns the result to database.DB so handlers that read
// the package-level DB variable see the test database. The handler must be
// torn down with t.Cleanup to avoid leaking state between tests.
func NewTestDB(t *testing.T) *gorm.DB {
	t.Helper()

	db, err := gorm.Open(sqlite.Open("file::memory:?cache=shared&_pragma=foreign_keys(1)"), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		t.Fatalf("failed to open in-memory sqlite: %v", err)
	}

	if err := db.AutoMigrate(
		&models.User{},
		&models.Child{},
		&models.Progress{},
		&models.QuizResult{},
		&models.GameStat{},
		&models.AdventureProgress{},
	); err != nil {
		t.Fatalf("failed to migrate test schema: %v", err)
	}

	prev := database.DB
	database.DB = db
	t.Cleanup(func() {
		database.DB = prev
		sqlDB, err := db.DB()
		if err == nil {
			_ = sqlDB.Close()
		}
	})

	return db
}

// NewTestConfig returns a config suitable for handler tests: a long random JWT
// secret, short token expiry, and dev environment so production guards don't
// trip.
func NewTestConfig() *config.Config {
	return &config.Config{
		Port:                  "0",
		AppEnv:                "test",
		JWTSecret:             "test-secret-that-is-definitely-long-enough-for-validation",
		JWTExpiryHours:        1,
		CORSAllowedOrigins:    []string{"http://localhost:3000"},
		RateLimitRequests:     1000,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 1000,
	}
}
