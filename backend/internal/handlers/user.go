package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/novaherdi/product-fullstack/backend/internal/middleware"
	"github.com/novaherdi/product-fullstack/backend/internal/repository"
)

type UserHandler struct {
	userRepo *repository.UserRepository
}

func NewUserHandler(r *repository.UserRepository) *UserHandler {
	return &UserHandler{userRepo: r}
}

func (h *UserHandler) GetProfile(c *gin.Context) {
	userID := c.GetUint(middleware.UserIDKey)
	user, err := h.userRepo.FindByID(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": user})
}

type UpdateProfileInput struct {
	Name    string `json:"name" binding:"omitempty,min=2,max=150"`
	Phone   string `json:"phone"`
	Address string `json:"address"`
}

func (h *UserHandler) UpdateProfile(c *gin.Context) {
	userID := c.GetUint(middleware.UserIDKey)
	var input UpdateProfileInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := h.userRepo.FindByID(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}

	if input.Name != "" {
		user.Name = input.Name
	}
	if input.Phone != "" {
		user.Phone = input.Phone
	}
	if input.Address != "" {
		user.Address = input.Address
	}

	if err := h.userRepo.Update(user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": user})
}
