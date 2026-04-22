package services

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/novaherdi/product-fullstack/backend/internal/models"
	"github.com/novaherdi/product-fullstack/backend/internal/repository"
	"github.com/redis/go-redis/v9"
)

type ProductService struct {
	productRepo  *repository.ProductRepository
	categoryRepo *repository.CategoryRepository
	redis        *redis.Client
}

func NewProductService(pr *repository.ProductRepository, cr *repository.CategoryRepository, rc *redis.Client) *ProductService {
	return &ProductService{productRepo: pr, categoryRepo: cr, redis: rc}
}

func (s *ProductService) GetProducts(filter repository.ProductFilter) (*repository.ProductResult, error) {
	cacheKey := fmt.Sprintf("products:p%d:l%d:c%d:s%s:b%s:min%d:max%d",
		filter.Page, filter.Limit, filter.CategoryID, filter.Search, filter.Brand, filter.MinPrice, filter.MaxPrice)

	ctx := context.Background()
	if cached, err := s.redis.Get(ctx, cacheKey).Bytes(); err == nil {
		var result repository.ProductResult
		if err := json.Unmarshal(cached, &result); err == nil {
			return &result, nil
		}
	}

	result, err := s.productRepo.FindAll(filter)
	if err != nil {
		return nil, err
	}

	if data, err := json.Marshal(result); err == nil {
		s.redis.Set(ctx, cacheKey, data, 5*time.Minute)
	}

	return result, nil
}

func (s *ProductService) GetProductByID(id uint) (*models.Product, error) {
	cacheKey := fmt.Sprintf("product:%d", id)
	ctx := context.Background()

	if cached, err := s.redis.Get(ctx, cacheKey).Bytes(); err == nil {
		var product models.Product
		if err := json.Unmarshal(cached, &product); err == nil {
			return &product, nil
		}
	}

	product, err := s.productRepo.FindByID(id)
	if err != nil {
		return nil, err
	}

	if data, err := json.Marshal(product); err == nil {
		s.redis.Set(ctx, cacheKey, data, 10*time.Minute)
	}

	return product, nil
}

func (s *ProductService) GetCategories() ([]models.Category, error) {
	cacheKey := "categories"
	ctx := context.Background()

	if cached, err := s.redis.Get(ctx, cacheKey).Bytes(); err == nil {
		var categories []models.Category
		if err := json.Unmarshal(cached, &categories); err == nil {
			return categories, nil
		}
	}

	categories, err := s.categoryRepo.FindAll()
	if err != nil {
		return nil, err
	}

	if data, err := json.Marshal(categories); err == nil {
		s.redis.Set(ctx, cacheKey, data, 30*time.Minute)
	}

	return categories, nil
}
