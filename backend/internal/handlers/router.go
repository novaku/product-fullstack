package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/novaherdi/product-fullstack/backend/internal/middleware"
)

func SetupRouter(
	jwtSecret string,
	authHandler *AuthHandler,
	productHandler *ProductHandler,
	cartHandler *CartHandler,
	orderHandler *OrderHandler,
	userHandler *UserHandler,
) *gin.Engine {
	r := gin.New()
	r.Use(middleware.Logger())
	r.Use(gin.Recovery())
	r.Use(middleware.CORS())

	api := r.Group("/api/v1")

	// Health check
	api.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Auth (public)
	auth := api.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
	}

	// Products & Categories (public)
	api.GET("/products", productHandler.GetProducts)
	api.GET("/products/:id", productHandler.GetProduct)
	api.GET("/categories", productHandler.GetCategories)

	// Protected routes
	protected := api.Group("")
	protected.Use(middleware.JWTAuth(jwtSecret))
	{
		// Cart
		protected.GET("/cart", cartHandler.GetCart)
		protected.POST("/cart/items", cartHandler.AddItem)
		protected.PUT("/cart/items/:id", cartHandler.UpdateItem)
		protected.DELETE("/cart/items/:id", cartHandler.DeleteItem)
		protected.DELETE("/cart", cartHandler.ClearCart)

		// Orders
		protected.POST("/orders", orderHandler.CreateOrder)
		protected.GET("/orders", orderHandler.GetOrders)
		protected.GET("/orders/:id", orderHandler.GetOrder)

		// User profile
		protected.GET("/users/profile", userHandler.GetProfile)
		protected.PUT("/users/profile", userHandler.UpdateProfile)
	}

	return r
}
