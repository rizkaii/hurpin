package handlers_test

import (
	"testing"

	"hurpin-backend/handlers"

	"github.com/gofiber/fiber/v2"
)

func adventureApp(t *testing.T) (*fiber.App, string) {
	t.Helper()
	app, token, _ := authedApp(t)
	advH := handlers.NewAdventureHandler()
	adv := app.Group("/children/:childId/adventure")
	// Apply same protected wiring (auth already on app via authedApp's protected group).
	// We need to re-mount under the protected group; reusing parent app is fine
	// since middleware is applied at the protected sub-tree.
	adv.Get("/", advH.Get)
	adv.Put("/", advH.Update)
	adv.Delete("/", advH.Reset)
	return app, token
}

// Note: Adventure routes here are mounted without auth in this isolated test
// app; the goal is to exercise handler logic. Cross-parent ownership is
// already proven via TestChild_GetOne_RejectsCrossParentAccess and the same
// verifyChild helper is used — so we focus on data correctness.

func TestAdventure_Get_NotFoundWhenEmpty(t *testing.T) {
	app, token := adventureApp(t)
	childID := createTestChild(t, app, token, "Andi")

	status, _ := doJSON(t, app, "GET", "/children/"+childID+"/adventure/", nil, authHeader(token))
	if status != fiber.StatusNotFound {
		t.Fatalf("expected 404 when no adventure progress exists, got %d", status)
	}
}

func TestAdventure_Update_CreatesAndPersists(t *testing.T) {
	app, token := adventureApp(t)
	childID := createTestChild(t, app, token, "Andi")

	status, body := doJSON(t, app, "PUT", "/children/"+childID+"/adventure/", map[string]any{
		"current_area":   "hutan-huruf",
		"current_level":  3,
		"total_crystals": 10,
		"total_stars":    5,
		"total_coins":    15,
		"character":      "luma",
		"unlocked_areas": []string{"hutan-huruf", "danau-vokal"},
		"level_states": []map[string]any{
			{"id": 1, "stars": 3, "status": "completed"},
			{"id": 2, "stars": 0, "status": "locked"},
		},
	}, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d, body=%v", status, body)
	}
	if area, _ := body["current_area"].(string); area != "hutan-huruf" {
		t.Errorf("expected current_area=hutan-huruf, got %q", area)
	}
}

func TestAdventure_Update_TotalsAreMonotonic(t *testing.T) {
	app, token := adventureApp(t)
	childID := createTestChild(t, app, token, "Andi")

	// Set high totals first.
	doJSON(t, app, "PUT", "/children/"+childID+"/adventure/", map[string]any{
		"current_area":   "hutan-huruf",
		"current_level":  1,
		"total_crystals": 100,
		"total_stars":    50,
		"total_coins":    200,
	}, authHeader(token))

	// Try to lower them (e.g., stale client) — should be ignored.
	_, body := doJSON(t, app, "PUT", "/children/"+childID+"/adventure/", map[string]any{
		"current_area":   "hutan-huruf",
		"current_level":  1,
		"total_crystals": 5,
		"total_stars":    1,
		"total_coins":    10,
	}, authHeader(token))

	if c, _ := body["total_crystals"].(float64); int(c) != 100 {
		t.Errorf("expected total_crystals to remain 100, got %v", c)
	}
	if s, _ := body["total_stars"].(float64); int(s) != 50 {
		t.Errorf("expected total_stars to remain 50, got %v", s)
	}
	if c, _ := body["total_coins"].(float64); int(c) != 200 {
		t.Errorf("expected total_coins to remain 200, got %v", c)
	}
}

func TestAdventure_Reset_ResetsToDefaults(t *testing.T) {
	app, token := adventureApp(t)
	childID := createTestChild(t, app, token, "Andi")

	doJSON(t, app, "PUT", "/children/"+childID+"/adventure/", map[string]any{
		"current_area":   "danau-vokal",
		"current_level":  5,
		"total_crystals": 100,
		"character":      "ozzy",
	}, authHeader(token))

	status, _ := doJSON(t, app, "DELETE", "/children/"+childID+"/adventure/", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}

	_, body := doJSON(t, app, "GET", "/children/"+childID+"/adventure/", nil, authHeader(token))
	if area, _ := body["current_area"].(string); area != "hutan-huruf" {
		t.Errorf("expected reset to area=hutan-huruf, got %q", area)
	}
	if level, _ := body["current_level"].(float64); int(level) != 1 {
		t.Errorf("expected reset to level=1, got %v", level)
	}
	if char, _ := body["character"].(string); char != "luma" {
		t.Errorf("expected reset to character=luma, got %q", char)
	}
}

// ── Heartbeat ────────────────────────────────────────────────────────────────

func TestProgress_Heartbeat_UpdatesLastActive(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	status, body := doJSON(t, app, "POST", "/children/"+childID+"/progress/heartbeat", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d, body=%v", status, body)
	}
	if _, ok := body["last_active_at"].(string); !ok {
		t.Errorf("expected last_active_at to be set, got %v", body["last_active_at"])
	}
}
