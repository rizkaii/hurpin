package main

import (
	"fmt"
	"log"
	"strings"
	"time"

	"hurpin-backend/config"
	"hurpin-backend/database"
	"hurpin-backend/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/helmet"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// Load + validate config (will fatal on insecure production settings).
	cfg := config.Load()

	// Connect database
	database.Connect(cfg)
	database.Migrate()

	app := buildApp(cfg)

	// Setup routes
	routes.Setup(app, cfg)

	// Start server
	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("Server starting on %s (env=%s)", addr, cfg.AppEnv)
	log.Fatal(app.Listen(addr))
}

// buildApp wires up the Fiber app with security middleware. Extracted from
// main() so tests can construct an app without binding a port.
func buildApp(cfg *config.Config) *fiber.App {
	app := fiber.New(fiber.Config{
		AppName:               "Hurpin Backend v1.0",
		DisableStartupMessage: false,
	})

	// Security headers (CSP, X-Frame-Options, etc.).
	app.Use(helmet.New())

	// Request logger.
	app.Use(logger.New())

	// CORS — origins now come from configuration.
	app.Use(cors.New(cors.Config{
		AllowOrigins: strings.Join(cfg.CORSAllowedOrigins, ","),
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	// Global rate limiter (per IP).
	app.Use(limiter.New(limiter.Config{
		Max:        cfg.RateLimitRequests,
		Expiration: time.Duration(cfg.RateLimitWindowSecs) * time.Second,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"error": "Terlalu banyak permintaan, coba lagi nanti",
			})
		},
	}))

	return app
}
