package config

import (
	"strings"
	"testing"
)

func TestConfig_Validate_DevelopmentAcceptsDefaultSecret(t *testing.T) {
	cfg := &Config{
		AppEnv:                "development",
		JWTSecret:             defaultDevJWTSecret,
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"http://localhost:3000"},
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	if err := cfg.Validate(); err != nil {
		t.Fatalf("expected dev config to pass validation, got: %v", err)
	}
}

func TestConfig_Validate_ProductionRefusesDefaultSecret(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             defaultDevJWTSecret,
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"https://app.hurpin.id"},
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	err := cfg.Validate()
	if err == nil {
		t.Fatal("expected production with default secret to fail validation")
	}
	if !strings.Contains(err.Error(), "JWT_SECRET") {
		t.Errorf("expected error to mention JWT_SECRET, got: %v", err)
	}
}

func TestConfig_Validate_ProductionRefusesShortSecret(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             "short",
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"https://app.hurpin.id"},
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	err := cfg.Validate()
	if err == nil || !strings.Contains(err.Error(), "32 characters") {
		t.Fatalf("expected length error, got: %v", err)
	}
}

func TestConfig_Validate_ProductionRefusesWildcardCORS(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             strings.Repeat("a", 64),
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"*"},
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	err := cfg.Validate()
	if err == nil || !strings.Contains(err.Error(), "wildcard") {
		t.Fatalf("expected wildcard CORS error, got: %v", err)
	}
}

func TestConfig_Validate_ProductionRefusesEmptyCORS(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             strings.Repeat("a", 64),
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    nil,
		DBSSLMode:             "require",
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	err := cfg.Validate()
	if err == nil || !strings.Contains(err.Error(), "CORS_ALLOWED_ORIGINS") {
		t.Fatalf("expected CORS error, got: %v", err)
	}
}

func TestConfig_Validate_ProductionRefusesInvalidSSL(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             strings.Repeat("a", 64),
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"https://app.hurpin.id"},
		DBSSLMode:             "invalid-ssl-mode",
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	err := cfg.Validate()
	if err == nil || !strings.Contains(err.Error(), "DB_SSLMODE") {
		t.Fatalf("expected DB_SSLMODE error, got: %v", err)
	}
}

func TestConfig_Validate_ProductionAcceptsValidConfig(t *testing.T) {
	cfg := &Config{
		AppEnv:                "production",
		JWTSecret:             strings.Repeat("x", 64),
		JWTExpiryHours:        72,
		CORSAllowedOrigins:    []string{"https://app.hurpin.id"},
		DBSSLMode:             "require",
		RateLimitRequests:     60,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 10,
	}
	if err := cfg.Validate(); err != nil {
		t.Fatalf("expected valid production config to pass, got: %v", err)
	}
}

func TestConfig_Validate_RejectsZeroRateLimits(t *testing.T) {
	tests := []struct {
		name    string
		cfg     Config
		wantSub string
	}{
		{
			name:    "zero requests",
			cfg:     Config{AppEnv: "test", JWTSecret: "x", JWTExpiryHours: 1, RateLimitRequests: 0, RateLimitWindowSecs: 60, AuthRateLimitRequests: 10},
			wantSub: "RATE_LIMIT_REQUESTS",
		},
		{
			name:    "zero window",
			cfg:     Config{AppEnv: "test", JWTSecret: "x", JWTExpiryHours: 1, RateLimitRequests: 60, RateLimitWindowSecs: 0, AuthRateLimitRequests: 10},
			wantSub: "RATE_LIMIT_REQUESTS",
		},
		{
			name:    "zero auth limit",
			cfg:     Config{AppEnv: "test", JWTSecret: "x", JWTExpiryHours: 1, RateLimitRequests: 60, RateLimitWindowSecs: 60, AuthRateLimitRequests: 0},
			wantSub: "AUTH_RATE_LIMIT_REQUESTS",
		},
		{
			name:    "zero expiry",
			cfg:     Config{AppEnv: "test", JWTSecret: "x", JWTExpiryHours: 0, RateLimitRequests: 60, RateLimitWindowSecs: 60, AuthRateLimitRequests: 10},
			wantSub: "JWT_EXPIRY_HOURS",
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.cfg.Validate()
			if err == nil || !strings.Contains(err.Error(), tt.wantSub) {
				t.Fatalf("expected error containing %q, got: %v", tt.wantSub, err)
			}
		})
	}
}

func TestConfig_IsProduction(t *testing.T) {
	tests := []struct {
		env  string
		want bool
	}{
		{"production", true},
		{"PRODUCTION", true},
		{"staging", true},
		{"development", false},
		{"DEV", false},
		{"test", false},
	}
	for _, tt := range tests {
		t.Run(tt.env, func(t *testing.T) {
			cfg := &Config{AppEnv: tt.env}
			if got := cfg.IsProduction(); got != tt.want {
				t.Errorf("IsProduction(%q) = %v, want %v", tt.env, got, tt.want)
			}
		})
	}
}

func TestParseOrigins(t *testing.T) {
	tests := []struct {
		in   string
		want []string
	}{
		{"", []string{}},
		{"http://a.com", []string{"http://a.com"}},
		{"http://a.com,http://b.com", []string{"http://a.com", "http://b.com"}},
		{"  http://a.com ,  http://b.com  ", []string{"http://a.com", "http://b.com"}},
		{",,http://a.com,,", []string{"http://a.com"}},
	}
	for _, tt := range tests {
		t.Run(tt.in, func(t *testing.T) {
			got := parseOrigins(tt.in)
			if !equalSlices(got, tt.want) {
				t.Errorf("parseOrigins(%q) = %v, want %v", tt.in, got, tt.want)
			}
		})
	}
}

func equalSlices(a, b []string) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}
