package handlers_test

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http/httptest"
	"strings"
	"testing"

	"hurpin-backend/database"
	"hurpin-backend/handlers"
	"hurpin-backend/middleware"
	"hurpin-backend/models"
	"hurpin-backend/testhelper"

	"github.com/gofiber/fiber/v2"
)

// newAuthApp builds a Fiber app wired with the auth handler and a shared test
// DB. The returned cleanup is called automatically via t.Cleanup in NewTestDB.
func newAuthApp(t *testing.T) *fiber.App {
	t.Helper()
	testhelper.NewTestDB(t)
	cfg := testhelper.NewTestConfig()

	app := fiber.New()
	auth := app.Group("/auth")
	h := handlers.NewAuthHandler(cfg)
	auth.Post("/register", h.Register)
	auth.Post("/login", h.Login)
	auth.Post("/child-login", h.ChildLogin)
	app.Get("/me", middleware.AuthRequired(cfg), h.Me)
	return app
}

func doJSON(t *testing.T, app *fiber.App, method, path string, body any, headers map[string]string) (int, map[string]any) {
	t.Helper()
	var bodyReader io.Reader
	if body != nil {
		raw, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("marshal body: %v", err)
		}
		bodyReader = bytes.NewReader(raw)
	}
	req := httptest.NewRequest(method, path, bodyReader)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test: %v", err)
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(resp.Body)

	out := map[string]any{}
	if len(raw) > 0 {
		_ = json.Unmarshal(raw, &out)
	}
	return resp.StatusCode, out
}

func TestRegister_Success(t *testing.T) {
	app := newAuthApp(t)
	status, body := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email":    "alice@example.com",
		"password": "secret123",
		"name":     "Alice",
	}, nil)

	if status != fiber.StatusCreated {
		t.Fatalf("expected 201, got %d, body=%v", status, body)
	}
	if _, ok := body["token"].(string); !ok {
		t.Errorf("expected token in response, got %v", body)
	}
}

func TestRegister_RejectsShortPassword(t *testing.T) {
	app := newAuthApp(t)
	status, body := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email":    "bob@example.com",
		"password": "abc",
		"name":     "Bob",
	}, nil)
	if status != fiber.StatusBadRequest {
		t.Fatalf("expected 400, got %d, body=%v", status, body)
	}
}

func TestRegister_RejectsDuplicateEmail(t *testing.T) {
	app := newAuthApp(t)
	payload := map[string]any{"email": "carol@example.com", "password": "secret123", "name": "Carol"}
	if status, _ := doJSON(t, app, "POST", "/auth/register", payload, nil); status != fiber.StatusCreated {
		t.Fatalf("first register should succeed, got %d", status)
	}
	status, body := doJSON(t, app, "POST", "/auth/register", payload, nil)
	if status != fiber.StatusConflict {
		t.Fatalf("expected 409 on duplicate, got %d, body=%v", status, body)
	}
}

func TestRegister_RejectsMissingFields(t *testing.T) {
	app := newAuthApp(t)
	cases := []map[string]any{
		{"password": "secret123", "name": "Dora"},
		{"email": "dora@example.com", "name": "Dora"},
		{"email": "dora@example.com", "password": "secret123"},
	}
	for _, p := range cases {
		status, _ := doJSON(t, app, "POST", "/auth/register", p, nil)
		if status != fiber.StatusBadRequest {
			t.Errorf("expected 400 for payload %v, got %d", p, status)
		}
	}
}

func TestLogin_Success(t *testing.T) {
	app := newAuthApp(t)
	doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "eve@example.com", "password": "secret123", "name": "Eve",
	}, nil)

	status, body := doJSON(t, app, "POST", "/auth/login", map[string]any{
		"email": "eve@example.com", "password": "secret123",
	}, nil)
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d, body=%v", status, body)
	}
	if _, ok := body["token"].(string); !ok {
		t.Errorf("expected token in body, got %v", body)
	}
}

func TestLogin_WrongPassword(t *testing.T) {
	app := newAuthApp(t)
	doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "frank@example.com", "password": "secret123", "name": "Frank",
	}, nil)
	status, _ := doJSON(t, app, "POST", "/auth/login", map[string]any{
		"email": "frank@example.com", "password": "wrong-password",
	}, nil)
	if status != fiber.StatusUnauthorized {
		t.Fatalf("expected 401 for wrong password, got %d", status)
	}
}

func TestLogin_UnknownEmail(t *testing.T) {
	app := newAuthApp(t)
	status, _ := doJSON(t, app, "POST", "/auth/login", map[string]any{
		"email": "nobody@example.com", "password": "secret123",
	}, nil)
	if status != fiber.StatusUnauthorized {
		t.Fatalf("expected 401 for unknown email, got %d", status)
	}
}

func TestMe_RequiresAuth(t *testing.T) {
	app := newAuthApp(t)
	status, _ := doJSON(t, app, "GET", "/me", nil, nil)
	if status != fiber.StatusUnauthorized {
		t.Fatalf("expected 401 without token, got %d", status)
	}
}

func TestMe_ReturnsCurrentUser(t *testing.T) {
	app := newAuthApp(t)
	_, regBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "grace@example.com", "password": "secret123", "name": "Grace",
	}, nil)
	token, _ := regBody["token"].(string)

	status, body := doJSON(t, app, "GET", "/me", nil, map[string]string{
		"Authorization": "Bearer " + token,
	})
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d, body=%v", status, body)
	}
	if email, _ := body["email"].(string); email != "grace@example.com" {
		t.Errorf("expected email grace@example.com, got %q", email)
	}
	// Password must never be returned.
	if _, has := body["password"]; has {
		t.Error("password leaked in /me response")
	}
}

func TestChildLogin_AutoRegistersChild(t *testing.T) {
	app := newAuthApp(t)
	// Register a parent first to obtain a parent_code.
	_, regBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "parent@example.com", "password": "secret123", "name": "Parent",
	}, nil)
	user, _ := regBody["user"].(map[string]any)
	parentCode, _ := user["parent_code"].(string)
	if parentCode == "" {
		t.Fatal("expected parent_code on register response")
	}

	status, body := doJSON(t, app, "POST", "/auth/child-login", map[string]any{
		"name":        "Andi",
		"parent_code": parentCode,
	}, nil)
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d, body=%v", status, body)
	}

	// Verify the child was created in the DB.
	var count int64
	database.DB.Model(&models.Child{}).Where("name = ?", "Andi").Count(&count)
	if count != 1 {
		t.Errorf("expected 1 child named Andi, got %d", count)
	}
}

func TestChildLogin_RejectsUnknownParentCode(t *testing.T) {
	app := newAuthApp(t)
	status, _ := doJSON(t, app, "POST", "/auth/child-login", map[string]any{
		"name":        "Andi",
		"parent_code": "999999",
	}, nil)
	if status != fiber.StatusUnauthorized {
		t.Fatalf("expected 401 for unknown parent_code, got %d", status)
	}
}

func TestChildLogin_AcceptsLegacyUniqueCode(t *testing.T) {
	app := newAuthApp(t)
	_, regBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "legacy@example.com", "password": "secret123", "name": "Legacy Parent",
	}, nil)
	user, _ := regBody["user"].(map[string]any)
	parentCode, _ := user["parent_code"].(string)

	// Use legacy field name "unique_code" instead of "parent_code".
	status, _ := doJSON(t, app, "POST", "/auth/child-login", map[string]any{
		"name":        "Budi",
		"unique_code": parentCode,
	}, nil)
	if status != fiber.StatusOK {
		t.Fatalf("expected 200 with legacy field, got %d", status)
	}
}

// Sanity check: registered passwords are stored as bcrypt hashes, not plain
// text. This guards against an accidental refactor that drops hashing.
func TestRegister_StoresHashedPassword(t *testing.T) {
	app := newAuthApp(t)
	doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "hash@example.com", "password": "plaintext-password", "name": "H",
	}, nil)

	var u models.User
	if err := database.DB.Where("email = ?", "hash@example.com").First(&u).Error; err != nil {
		t.Fatalf("user not found: %v", err)
	}
	if u.Password == "plaintext-password" {
		t.Fatal("password stored in plaintext!")
	}
	if !strings.HasPrefix(u.Password, "$2") {
		t.Errorf("expected bcrypt hash prefix, got %q", u.Password)
	}
}
