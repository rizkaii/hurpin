package routes

import (
	"time"

	"hurpin-backend/config"
	"hurpin-backend/handlers"
	"hurpin-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"
)

func Setup(app *fiber.App, cfg *config.Config) {
	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "ok",
			"service": "hurpin-backend",
		})
	})

	api := app.Group("/api/v1")

	// Auth routes (public, brute-force-prone — apply tighter rate limit).
	authLimiter := limiter.New(limiter.Config{
		Max:        cfg.AuthRateLimitRequests,
		Expiration: time.Duration(cfg.RateLimitWindowSecs) * time.Second,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"error": "Terlalu banyak percobaan login, coba lagi nanti",
			})
		},
	})

	authHandler := handlers.NewAuthHandler(cfg)
	auth := api.Group("/auth", authLimiter)
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)
	auth.Post("/child-login", authHandler.ChildLogin)

	// Protected routes
	protected := api.Group("", middleware.AuthRequired(cfg))

	// User
	protected.Get("/me", authHandler.Me)

	// Children
	childHandler := handlers.NewChildHandler()
	children := protected.Group("/children")
	children.Post("/", childHandler.Create)
	children.Get("/", childHandler.GetAll)
	children.Get("/:id", childHandler.GetOne)
	children.Delete("/:id", childHandler.Delete)

	// Progress
	progressHandler := handlers.NewProgressHandler()
	progress := protected.Group("/children/:childId/progress")
	progress.Get("/", progressHandler.Get)
	progress.Put("/", progressHandler.Update)
	progress.Delete("/", progressHandler.Reset)
	progress.Post("/quiz", progressHandler.RecordQuiz)
	progress.Get("/quiz-history", progressHandler.GetQuizHistory)
	progress.Post("/heartbeat", progressHandler.Heartbeat)
	progress.Post("/game-stat", progressHandler.RecordGameStat)
	progress.Get("/game-stats", progressHandler.GetGameStats)

	// Adventure game progress (Petualangan Literasi)
	adventureHandler := handlers.NewAdventureHandler()
	adventure := protected.Group("/children/:childId/adventure")
	adventure.Get("/", adventureHandler.Get)
	adventure.Put("/", adventureHandler.Update)
	adventure.Delete("/", adventureHandler.Reset)
}
