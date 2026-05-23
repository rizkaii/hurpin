package main

import (
	"fmt"
	"log"

	"hurpin-backend/config"
	"hurpin-backend/database"
	"hurpin-backend/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// Load config
	cfg := config.Load()

	// Connect database
	database.Connect(cfg)
	database.Migrate()

	// Create Fiber app
	app := fiber.New(fiber.Config{
		AppName: "Hurpin Backend v1.0",
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:3000, http://localhost:3001",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	// Setup routes
	routes.Setup(app, cfg)

	// Start server
	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("Server starting on %s", addr)
	log.Fatal(app.Listen(addr))
}
