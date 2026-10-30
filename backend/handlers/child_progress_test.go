package handlers_test

import (
	"testing"

	"hurpin-backend/database"
	"hurpin-backend/handlers"
	"hurpin-backend/middleware"
	"hurpin-backend/models"
	"hurpin-backend/testhelper"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// authedApp wires the children + progress + adventure groups behind auth
// middleware, returns the app, a parent JWT, and the parent's ID for tests
// that need to seed a child manually.
func authedApp(t *testing.T) (app *fiber.App, parentToken string, parentID uuid.UUID) {
	t.Helper()
	testhelper.NewTestDB(t)
	cfg := testhelper.NewTestConfig()

	app = fiber.New()
	authH := handlers.NewAuthHandler(cfg)
	app.Post("/auth/register", authH.Register)

	protected := app.Group("", middleware.AuthRequired(cfg))
	childH := handlers.NewChildHandler()
	children := protected.Group("/children")
	children.Post("/", childH.Create)
	children.Get("/", childH.GetAll)
	children.Get("/:id", childH.GetOne)
	children.Delete("/:id", childH.Delete)

	progressH := handlers.NewProgressHandler()
	progress := protected.Group("/children/:childId/progress")
	progress.Get("/", progressH.Get)
	progress.Put("/", progressH.Update)
	progress.Delete("/", progressH.Reset)
	progress.Post("/quiz", progressH.RecordQuiz)
	progress.Get("/quiz-history", progressH.GetQuizHistory)
	progress.Post("/heartbeat", progressH.Heartbeat)
	progress.Post("/game-stat", progressH.RecordGameStat)
	progress.Get("/game-stats", progressH.GetGameStats)

	// Register a parent and capture its token + id.
	_, body := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "p@example.com", "password": "secret123", "name": "P",
	}, nil)
	parentToken, _ = body["token"].(string)
	user, _ := body["user"].(map[string]any)
	idStr, _ := user["id"].(string)
	parentID, _ = uuid.Parse(idStr)
	return app, parentToken, parentID
}

func authHeader(token string) map[string]string {
	return map[string]string{"Authorization": "Bearer " + token}
}

// ── Child handler ────────────────────────────────────────────────────────────

func TestChild_Create_Success(t *testing.T) {
	app, token, _ := authedApp(t)
	status, body := doJSON(t, app, "POST", "/children/", map[string]any{
		"name": "Andi", "age": 5,
	}, authHeader(token))
	if status != fiber.StatusCreated {
		t.Fatalf("expected 201, got %d, body=%v", status, body)
	}
	if name, _ := body["name"].(string); name != "Andi" {
		t.Errorf("expected name Andi, got %q", name)
	}
}

func TestChild_Create_RejectsEmptyName(t *testing.T) {
	app, token, _ := authedApp(t)
	status, _ := doJSON(t, app, "POST", "/children/", map[string]any{
		"name": "", "age": 5,
	}, authHeader(token))
	if status != fiber.StatusBadRequest {
		t.Fatalf("expected 400, got %d", status)
	}
}

func TestChild_GetAll_OnlyReturnsOwnChildren(t *testing.T) {
	app, token, _ := authedApp(t)
	doJSON(t, app, "POST", "/children/", map[string]any{"name": "A", "age": 5}, authHeader(token))
	doJSON(t, app, "POST", "/children/", map[string]any{"name": "B", "age": 6}, authHeader(token))

	// Register a second parent and ensure their list is empty.
	_, otherBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "other@example.com", "password": "secret123", "name": "Other",
	}, nil)
	otherToken, _ := otherBody["token"].(string)

	status, _ := doJSON(t, app, "GET", "/children/", nil, authHeader(otherToken))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}

	// Use raw response by reading children for the other parent — JSON helper
	// returns a map, so query DB directly for assertion.
	var count int64
	otherUser, _ := otherBody["user"].(map[string]any)
	otherID, _ := otherUser["id"].(string)
	database.DB.Model(&models.Child{}).Where("parent_id = ?", otherID).Count(&count)
	if count != 0 {
		t.Errorf("expected 0 children for other parent, got %d", count)
	}
}

func TestChild_GetOne_RejectsCrossParentAccess(t *testing.T) {
	app, tokenA, _ := authedApp(t)
	_, body := doJSON(t, app, "POST", "/children/", map[string]any{"name": "Andi", "age": 5}, authHeader(tokenA))
	childID, _ := body["id"].(string)

	// Register a different parent.
	_, otherBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "intruder@example.com", "password": "secret123", "name": "X",
	}, nil)
	otherToken, _ := otherBody["token"].(string)

	status, _ := doJSON(t, app, "GET", "/children/"+childID, nil, authHeader(otherToken))
	if status != fiber.StatusNotFound {
		t.Fatalf("expected 404 for cross-parent child access, got %d", status)
	}
}

func TestChild_Delete_Success(t *testing.T) {
	app, token, _ := authedApp(t)
	_, body := doJSON(t, app, "POST", "/children/", map[string]any{"name": "Z", "age": 4}, authHeader(token))
	childID, _ := body["id"].(string)

	status, _ := doJSON(t, app, "DELETE", "/children/"+childID, nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}

	var count int64
	database.DB.Unscoped().Model(&models.Child{}).Where("id = ? AND deleted_at IS NULL", childID).Count(&count)
	if count != 0 {
		t.Errorf("expected child to be soft-deleted, but %d non-deleted rows remain", count)
	}
}

// ── Progress handler ─────────────────────────────────────────────────────────

func createTestChild(t *testing.T, app *fiber.App, token string, name string) string {
	t.Helper()
	_, body := doJSON(t, app, "POST", "/children/", map[string]any{"name": name, "age": 5}, authHeader(token))
	id, _ := body["id"].(string)
	if id == "" {
		t.Fatalf("expected child id, got body=%v", body)
	}
	return id
}

func TestProgress_GetUpdate(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	// Initial GET: returns zero progress.
	status, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200 on get, got %d", status)
	}
	if learned, _ := body["letters_learned"].([]any); len(learned) != 0 {
		t.Errorf("expected empty letters_learned, got %v", learned)
	}

	// Update.
	status, _ = doJSON(t, app, "PUT", "/children/"+childID+"/progress/", map[string]any{
		"letters_learned": []string{"a", "b", "c"},
		"letters_traced":  []string{"a"},
		"quiz_correct":    3,
		"quiz_total":      5,
		"stars":           6,
		"duration":        120,
	}, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200 on update, got %d", status)
	}

	// GET again to verify persistence.
	_, body = doJSON(t, app, "GET", "/children/"+childID+"/progress/", nil, authHeader(token))
	learned, _ := body["letters_learned"].([]any)
	if len(learned) != 3 {
		t.Errorf("expected 3 letters_learned, got %d", len(learned))
	}
	stars, _ := body["stars"].(float64)
	if stars != 6 {
		t.Errorf("expected stars=6, got %v", stars)
	}
}

func TestProgress_RejectsCrossParentAccess(t *testing.T) {
	app, tokenA, _ := authedApp(t)
	childID := createTestChild(t, app, tokenA, "Andi")

	_, otherBody := doJSON(t, app, "POST", "/auth/register", map[string]any{
		"email": "stranger@example.com", "password": "secret123", "name": "S",
	}, nil)
	otherToken, _ := otherBody["token"].(string)

	status, _ := doJSON(t, app, "GET", "/children/"+childID+"/progress/", nil, authHeader(otherToken))
	if status != fiber.StatusNotFound {
		t.Fatalf("expected 404 cross-parent, got %d", status)
	}

	status, _ = doJSON(t, app, "PUT", "/children/"+childID+"/progress/", map[string]any{
		"letters_learned": []string{"a"},
	}, authHeader(otherToken))
	if status != fiber.StatusNotFound {
		t.Fatalf("expected 404 on cross-parent update, got %d", status)
	}
}

func TestProgress_RecordQuiz_AwardsStarsOnCorrect(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	for i := 0; i < 3; i++ {
		status, _ := doJSON(t, app, "POST", "/children/"+childID+"/progress/quiz", map[string]any{
			"letter": "a", "is_correct": true,
		}, authHeader(token))
		if status != fiber.StatusOK {
			t.Fatalf("iteration %d: expected 200, got %d", i, status)
		}
	}
	// 1 wrong answer: should not add stars.
	doJSON(t, app, "POST", "/children/"+childID+"/progress/quiz", map[string]any{
		"letter": "b", "is_correct": false,
	}, authHeader(token))

	_, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/", nil, authHeader(token))
	stars, _ := body["stars"].(float64)
	if int(stars) != 6 { // 3 correct × 2 stars each
		t.Errorf("expected 6 stars (3 correct × 2), got %v", stars)
	}
	correct, _ := body["quiz_correct"].(float64)
	total, _ := body["quiz_total"].(float64)
	if int(correct) != 3 || int(total) != 4 {
		t.Errorf("expected 3 correct / 4 total, got %v / %v", correct, total)
	}
}

func TestProgress_GetQuizHistory_Pagination(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	// Record 25 quiz answers.
	for i := 0; i < 25; i++ {
		doJSON(t, app, "POST", "/children/"+childID+"/progress/quiz", map[string]any{
			"letter": "a", "is_correct": true,
		}, authHeader(token))
	}

	status, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/quiz-history?page=1&limit=10", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}
	data, _ := body["data"].([]any)
	if len(data) != 10 {
		t.Errorf("expected 10 results on page 1, got %d", len(data))
	}
	total, _ := body["total"].(float64)
	if int(total) != 25 {
		t.Errorf("expected total=25, got %v", total)
	}
}

func TestProgress_RecordGameStat_RejectsUnknownGame(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	status, _ := doJSON(t, app, "POST", "/children/"+childID+"/progress/game-stat", map[string]any{
		"game_key": "unknown-game", "is_correct": true, "score": 100,
	}, authHeader(token))
	if status != fiber.StatusBadRequest {
		t.Fatalf("expected 400 for unknown game, got %d", status)
	}
}

func TestProgress_GameStats_AllGamesAlwaysPresent(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	// Play only one game.
	doJSON(t, app, "POST", "/children/"+childID+"/progress/game-stat", map[string]any{
		"game_key": "lengkapi", "is_correct": true, "score": 50,
	}, authHeader(token))

	status, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/game-stats", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}
	data, _ := body["data"].([]any)
	if len(data) != len(handlers.GameOrder) {
		t.Errorf("expected %d entries (one per game), got %d", len(handlers.GameOrder), len(data))
	}
	// Verify the played game has score 50.
	for _, item := range data {
		m := item.(map[string]any)
		if m["game_key"] == "lengkapi" {
			if score, _ := m["best_score"].(float64); int(score) != 50 {
				t.Errorf("expected lengkapi best_score=50, got %v", score)
			}
		}
	}
}

func TestProgress_GameStats_BestScoreIsMonotonic(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	scores := []int{30, 80, 50, 70, 90}
	for _, s := range scores {
		doJSON(t, app, "POST", "/children/"+childID+"/progress/game-stat", map[string]any{
			"game_key": "tebak", "is_correct": true, "score": s,
		}, authHeader(token))
	}

	_, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/game-stats", nil, authHeader(token))
	data, _ := body["data"].([]any)
	for _, item := range data {
		m := item.(map[string]any)
		if m["game_key"] == "tebak" {
			best, _ := m["best_score"].(float64)
			if int(best) != 90 {
				t.Errorf("expected best_score=90 (max of %v), got %v", scores, best)
			}
		}
	}
}

func TestProgress_Reset_ClearsEverything(t *testing.T) {
	app, token, _ := authedApp(t)
	childID := createTestChild(t, app, token, "Andi")

	// Seed some progress + quiz answers.
	doJSON(t, app, "PUT", "/children/"+childID+"/progress/", map[string]any{
		"letters_learned": []string{"a", "b"},
		"stars":           10,
		"quiz_total":      5,
		"quiz_correct":    3,
	}, authHeader(token))
	doJSON(t, app, "POST", "/children/"+childID+"/progress/quiz", map[string]any{
		"letter": "a", "is_correct": true,
	}, authHeader(token))

	// Reset.
	status, _ := doJSON(t, app, "DELETE", "/children/"+childID+"/progress/", nil, authHeader(token))
	if status != fiber.StatusOK {
		t.Fatalf("expected 200, got %d", status)
	}

	_, body := doJSON(t, app, "GET", "/children/"+childID+"/progress/", nil, authHeader(token))
	if stars, _ := body["stars"].(float64); stars != 0 {
		t.Errorf("expected stars=0 after reset, got %v", stars)
	}

	// Quiz history should be empty too.
	var quizCount int64
	database.DB.Model(&models.QuizResult{}).Where("child_id = ?", childID).Count(&quizCount)
	if quizCount != 0 {
		t.Errorf("expected 0 quiz results after reset, got %d", quizCount)
	}
}
