package config

import (
	"fmt"
	"log"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

// defaultDevJWTSecret is intentionally well-known so we can refuse to use it in
// production. Treat any match as "secret not configured".
const defaultDevJWTSecret = "dev-secret-key"

type Config struct {
	Port           string
	AppEnv         string
	DBHost         string
	DBPort         string
	DBUser         string
	DBPassword     string
	DBName         string
	DBSSLMode      string
	JWTSecret      string
	JWTExpiryHours int

	// CORS
	CORSAllowedOrigins []string

	// Rate limiting
	RateLimitRequests     int
	RateLimitWindowSecs   int
	AuthRateLimitRequests int
}

// IsProduction reports whether the app is running in a production-like
// environment. We treat anything not explicitly "development" or "test" as
// production-leaning so misconfigurations fail safely.
func (c *Config) IsProduction() bool {
	env := strings.ToLower(c.AppEnv)
	return env != "development" && env != "dev" && env != "test"
}

// Load reads configuration from environment variables (and .env if present)
// and validates security-critical settings. It calls log.Fatalf on
// misconfiguration so the process refuses to start instead of running with an
// insecure default.
func Load() *Config {
	_ = godotenv.Load()

	cfg := &Config{
		Port:                  getEnv("PORT", "8080"),
		AppEnv:                getEnv("APP_ENV", "development"),
		DBHost:                getEnv("DB_HOST", "localhost"),
		DBPort:                getEnv("DB_PORT", "5432"),
		DBUser:                getEnv("DB_USER", "postgres"),
		DBPassword:            getEnv("DB_PASSWORD", "postgres"),
		DBName:                getEnv("DB_NAME", "hurpin"),
		DBSSLMode:             getEnv("DB_SSLMODE", "disable"),
		JWTSecret:             getEnv("JWT_SECRET", defaultDevJWTSecret),
		JWTExpiryHours:        getEnvInt("JWT_EXPIRY_HOURS", 72),
		CORSAllowedOrigins:    parseOrigins(getEnv("CORS_ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001")),
		RateLimitRequests:     getEnvInt("RATE_LIMIT_REQUESTS", 60),
		RateLimitWindowSecs:   getEnvInt("RATE_LIMIT_WINDOW_SECONDS", 60),
		AuthRateLimitRequests: getEnvInt("AUTH_RATE_LIMIT_REQUESTS", 10),
	}

	if err := cfg.Validate(); err != nil {
		log.Fatalf("config: %v", err)
	}
	return cfg
}

// Validate enforces security-critical invariants. Callers may also use this
// directly in tests.
func (c *Config) Validate() error {
	if c.IsProduction() {
		if c.JWTSecret == "" || c.JWTSecret == defaultDevJWTSecret {
			return fmt.Errorf("JWT_SECRET must be set to a strong random value in production (current value is empty or the default development secret)")
		}
		if len(c.JWTSecret) < 32 {
			return fmt.Errorf("JWT_SECRET must be at least 32 characters in production (current length: %d)", len(c.JWTSecret))
		}
		if len(c.CORSAllowedOrigins) == 0 {
			return fmt.Errorf("CORS_ALLOWED_ORIGINS must list at least one origin in production")
		}
		for _, origin := range c.CORSAllowedOrigins {
			if origin == "*" {
				return fmt.Errorf("CORS_ALLOWED_ORIGINS must not be wildcard ('*') in production")
			}
		}
		// DB_SSLMODE=disable is acceptable when backend and postgres run on the
		// same Docker-internal network (traffic never leaves the host).
		// If you run an external managed DB (e.g. RDS, Cloud SQL), set
		// DB_SSLMODE=require or verify-full in .env.prod.
		if c.DBSSLMode != "" && c.DBSSLMode != "disable" && c.DBSSLMode != "require" &&
			c.DBSSLMode != "verify-ca" && c.DBSSLMode != "verify-full" {
			return fmt.Errorf("DB_SSLMODE must be one of: disable, require, verify-ca, verify-full")
		}
	}
	if c.JWTExpiryHours <= 0 {
		return fmt.Errorf("JWT_EXPIRY_HOURS must be positive (got %d)", c.JWTExpiryHours)
	}
	if c.RateLimitRequests <= 0 || c.RateLimitWindowSecs <= 0 {
		return fmt.Errorf("RATE_LIMIT_REQUESTS and RATE_LIMIT_WINDOW_SECONDS must be positive")
	}
	if c.AuthRateLimitRequests <= 0 {
		return fmt.Errorf("AUTH_RATE_LIMIT_REQUESTS must be positive")
	}
	return nil
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	v, ok := os.LookupEnv(key)
	if !ok {
		return fallback
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return fallback
	}
	return n
}

func parseOrigins(raw string) []string {
	parts := strings.Split(raw, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if trimmed := strings.TrimSpace(p); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}
