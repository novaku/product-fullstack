package repository

import (
	"github.com/novaherdi/product-fullstack/backend/internal/models"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type CartRepository struct {
	db *gorm.DB
}

func NewCartRepository(db *gorm.DB) *CartRepository {
	return &CartRepository{db: db}
}

func (r *CartRepository) GetOrCreate(userID uint) (*models.Cart, error) {
	var cart models.Cart
	err := r.db.Where(models.Cart{UserID: userID}).
		Attrs(models.Cart{UserID: userID}).
		FirstOrCreate(&cart).Error
	return &cart, err
}

func (r *CartRepository) GetWithItems(userID uint) (*models.Cart, error) {
	var cart models.Cart
	err := r.db.
		Preload("Items.Product.Category").
		Where("user_id = ?", userID).
		First(&cart).Error
	if err == gorm.ErrRecordNotFound {
		return &models.Cart{UserID: userID, Items: []models.CartItem{}}, nil
	}
	return &cart, err
}

func (r *CartRepository) UpsertItem(cartID, productID uint, quantity int) error {
	item := models.CartItem{
		CartID:    cartID,
		ProductID: productID,
		Quantity:  quantity,
	}
	return r.db.Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "cart_id"}, {Name: "product_id"}},
		DoUpdates: clause.AssignmentColumns([]string{"quantity"}),
	}).Create(&item).Error
}

func (r *CartRepository) UpdateItemQuantity(cartID, itemID uint, quantity int) error {
	return r.db.Model(&models.CartItem{}).
		Where("id = ? AND cart_id = ?", itemID, cartID).
		Update("quantity", quantity).Error
}

func (r *CartRepository) DeleteItem(cartID, itemID uint) error {
	return r.db.Where("id = ? AND cart_id = ?", itemID, cartID).
		Delete(&models.CartItem{}).Error
}

func (r *CartRepository) ClearCart(cartID uint) error {
	return r.db.Where("cart_id = ?", cartID).Delete(&models.CartItem{}).Error
}
