package main

import (
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/novaherdi/product-fullstack/backend/internal/config"
	"github.com/novaherdi/product-fullstack/backend/internal/database"
	"github.com/novaherdi/product-fullstack/backend/internal/handlers"
	"github.com/novaherdi/product-fullstack/backend/internal/queue"
	"github.com/novaherdi/product-fullstack/backend/internal/repository"
	"github.com/novaherdi/product-fullstack/backend/internal/services"
)

func main() {
	// Load config
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Config error: %v", err)
	}

	// Connect MySQL
	db, err := database.NewMySQL(cfg)
	if err != nil {
		log.Fatalf("MySQL connection failed: %v", err)
	}

	// Connect Redis
	redisClient, err := database.NewRedis(cfg)
	if err != nil {
		log.Fatalf("Redis connection failed: %v", err)
	}
	defer redisClient.Close()

	// Connect RabbitMQ publisher
	publisher, err := queue.NewPublisher(cfg.RabbitMQ.URL)
	if err != nil {
		log.Printf("Warning: RabbitMQ publisher unavailable: %v", err)
		publisher = nil
	} else {
		defer publisher.Close()
	}

	// Connect RabbitMQ consumer
	consumer, err := queue.NewConsumer(cfg.RabbitMQ.URL)
	if err != nil {
		log.Printf("Warning: RabbitMQ consumer unavailable: %v", err)
	} else {
		defer consumer.Close()
		orderRepo := repository.NewOrderRepository(db)
		consumer.StartConsuming(func(msg queue.OrderMessage) error {
			log.Printf("Processing order %d for user %d, total: Rp%d", msg.OrderID, msg.UserID, msg.TotalAmount)
			return orderRepo.UpdateStatus(msg.OrderID, "processing")
		})
	}

	// Repositories
	userRepo := repository.NewUserRepository(db)
	productRepo := repository.NewProductRepository(db)
	categoryRepo := repository.NewCategoryRepository(db)
	cartRepo := repository.NewCartRepository(db)
	orderRepo := repository.NewOrderRepository(db)

	// Services
	authService := services.NewAuthService(userRepo, cfg.JWT.Secret, cfg.JWT.ExpiryHours)
	productService := services.NewProductService(productRepo, categoryRepo, redisClient)
	orderService := services.NewOrderService(orderRepo, cartRepo, productRepo, publisher)

	// Handlers
	authHandler := handlers.NewAuthHandler(authService)
	productHandler := handlers.NewProductHandler(productService)
	cartHandler := handlers.NewCartHandler(cartRepo, productRepo)
	orderHandler := handlers.NewOrderHandler(orderService)
	userHandler := handlers.NewUserHandler(userRepo)

	// Router
	router := handlers.SetupRouter(
		cfg.JWT.Secret,
		authHandler,
		productHandler,
		cartHandler,
		orderHandler,
		userHandler,
	)

	server := &http.Server{
		Addr:    ":" + cfg.App.Port,
		Handler: router,
	}

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		log.Printf("Server running on http://localhost:%s", cfg.App.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	<-quit
	log.Println("Shutting down server...")
}
