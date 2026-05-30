package middleware

import (
	"io"
	"net/http/httptest"
	"strings"
	"testing"

	"hurpin-backend/config"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

func newTestConfig() *config.Config {
	return &config.Config{
		AppEnv:                "test",
		JWTSecret:             "test-secret-long-enough-for-validation-test-suite",
		JWTExpiryHours:        1,
		RateLimitRequests:     1000,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 1000,
	}
}

func TestGenerateToken_RoundTrip(t *testing.T) {
	cfg := newTestConfig()
	userID := uuid.New()

	token, err := GenerateToken(cfg, userID, "user@example.com")
	if err != nil {
		t.Fatalf("generate token: %v", err)
	}
	if token == "" {
		t.Fatal("expected non-empty token")
	}

	app := fiber.New()
	var capturedID uuid.UUID
	var capturedEmail string
	app.Get("/me", AuthRequired(cfg), func(c *fiber.Ctx) error {
		capturedID = c.Locals("userID").(uuid.UUID)
		capturedEmail = c.Locals("email").(string)
		return c.SendString("ok")
	})

	req := httptest.NewRequest("GET", "/me", nil)
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	if resp.StatusCode != fiber.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		t.Fatalf("expected 200, got %d: %s", resp.StatusCode, body)
	}
	if capturedID != userID {
		t.Errorf("expected userID %v, got %v", userID, capturedID)
	}
	if capturedEmail != "user@example.com" {
		t.Errorf("expected email user@example.com, got %q", capturedEmail)
	}
}

func TestAuthRequired_RejectsMissingHeader(t *testing.T) {
	app := fiber.New()
	app.Get("/me", AuthRequired(newTestConfig()), func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	resp, err := app.Test(httptest.NewRequest("GET", "/me", nil))
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	if resp.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("expected 401, got %d", resp.StatusCode)
	}
}

func TestAuthRequired_RejectsMalformedHeader(t *testing.T) {
	app := fiber.New()
	app.Get("/me", AuthRequired(newTestConfig()), func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	req := httptest.NewRequest("GET", "/me", nil)
	req.Header.Set("Authorization", "NotBearer xyz")
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	if resp.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("expected 401, got %d", resp.StatusCode)
	}
}

func TestAuthRequired_RejectsTokenSignedWithDifferentSecret(t *testing.T) {
	otherCfg := &config.Config{
		AppEnv:                "test",
		JWTSecret:             "completely-different-secret-1234567890",
		JWTExpiryHours:        1,
		RateLimitRequests:     1000,
		RateLimitWindowSecs:   60,
		AuthRateLimitRequests: 1000,
	}
	token, err := GenerateToken(otherCfg, uuid.New(), "x@y.z")
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	app := fiber.New()
	app.Get("/me", AuthRequired(newTestConfig()), func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	req := httptest.NewRequest("GET", "/me", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	if resp.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("expected 401 for token with wrong secret, got %d", resp.StatusCode)
	}
}

func TestAuthRequired_RejectsGarbageToken(t *testing.T) {
	app := fiber.New()
	app.Get("/me", AuthRequired(newTestConfig()), func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	req := httptest.NewRequest("GET", "/me", nil)
	req.Header.Set("Authorization", "Bearer "+strings.Repeat("a", 30))
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	if resp.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("expected 401 for garbage token, got %d", resp.StatusCode)
	}
}
