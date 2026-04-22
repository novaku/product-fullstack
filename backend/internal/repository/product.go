package repository

import (
	"fmt"

	"github.com/novaherdi/product-fullstack/backend/internal/models"
	"gorm.io/gorm"
)

type ProductFilter struct {
	Search     string
	CategoryID uint
	MinPrice   int64
	MaxPrice   int64
	Brand      string
	Page       int
	Limit      int
}

type ProductResult struct {
	Products []models.Product `json:"products"`
	Total    int64            `json:"total"`
	Page     int              `json:"page"`
	Limit    int              `json:"limit"`
	Pages    int              `json:"pages"`
}

type ProductRepository struct {
	db *gorm.DB
}

func NewProductRepository(db *gorm.DB) *ProductRepository {
	return &ProductRepository{db: db}
}

func (r *ProductRepository) FindAll(f ProductFilter) (*ProductResult, error) {
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 || f.Limit > 100 {
		f.Limit = 20
	}

	query := r.db.Model(&models.Product{}).Where("is_active = ?", true).Preload("Category")

	if f.Search != "" {
		query = query.Where("MATCH(name, description, brand) AGAINST(? IN BOOLEAN MODE)", fmt.Sprintf("*%s*", f.Search))
	}
	if f.CategoryID > 0 {
		query = query.Where("category_id = ?", f.CategoryID)
	}
	if f.MinPrice > 0 {
		query = query.Where("price >= ?", f.MinPrice)
	}
	if f.MaxPrice > 0 {
		query = query.Where("price <= ?", f.MaxPrice)
	}
	if f.Brand != "" {
		query = query.Where("brand = ?", f.Brand)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, err
	}

	offset := (f.Page - 1) * f.Limit
	var products []models.Product
	if err := query.Offset(offset).Limit(f.Limit).Order("created_at DESC").Find(&products).Error; err != nil {
		return nil, err
	}

	pages := int(total) / f.Limit
	if int(total)%f.Limit != 0 {
		pages++
	}

	return &ProductResult{
		Products: products,
		Total:    total,
		Page:     f.Page,
		Limit:    f.Limit,
		Pages:    pages,
	}, nil
}

func (r *ProductRepository) FindByID(id uint) (*models.Product, error) {
	var product models.Product
	err := r.db.Preload("Category").First(&product, id).Error
	return &product, err
}

func (r *ProductRepository) FindBySlug(slug string) (*models.Product, error) {
	var product models.Product
	err := r.db.Preload("Category").Where("slug = ? AND is_active = ?", slug, true).First(&product).Error
	return &product, err
}

func (r *ProductRepository) DecrementStock(id uint, qty int) error {
	return r.db.Model(&models.Product{}).
		Where("id = ? AND stock >= ?", id, qty).
		UpdateColumn("stock", gorm.Expr("stock - ?", qty)).Error
}
