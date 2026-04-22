package services

import (
	"encoding/json"
	"errors"

	"github.com/novaherdi/product-fullstack/backend/internal/models"
	"github.com/novaherdi/product-fullstack/backend/internal/queue"
	"github.com/novaherdi/product-fullstack/backend/internal/repository"
)

type OrderService struct {
	orderRepo   *repository.OrderRepository
	cartRepo    *repository.CartRepository
	productRepo *repository.ProductRepository
	publisher   *queue.Publisher
}

func NewOrderService(
	or *repository.OrderRepository,
	cr *repository.CartRepository,
	pr *repository.ProductRepository,
	pub *queue.Publisher,
) *OrderService {
	return &OrderService{orderRepo: or, cartRepo: cr, productRepo: pr, publisher: pub}
}

type CreateOrderInput struct {
	ShippingAddress ShippingAddress `json:"shipping_address" binding:"required"`
	PaymentMethod   string          `json:"payment_method" binding:"required"`
	Notes           string          `json:"notes"`
}

type ShippingAddress struct {
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	Address  string `json:"address"`
	City     string `json:"city"`
	Province string `json:"province"`
	ZipCode  string `json:"zip_code"`
}

func (s *OrderService) CreateOrder(userID uint, input CreateOrderInput) (*models.Order, error) {
	cart, err := s.cartRepo.GetWithItems(userID)
	if err != nil || len(cart.Items) == 0 {
		return nil, errors.New("cart is empty")
	}

	var totalAmount int64
	var orderItems []models.OrderItem
	for _, item := range cart.Items {
		product, err := s.productRepo.FindByID(item.ProductID)
		if err != nil {
			return nil, errors.New("product not found: " + err.Error())
		}
		if product.Stock < item.Quantity {
			return nil, errors.New("insufficient stock for: " + product.Name)
		}
		subtotal := product.Price * int64(item.Quantity)
		totalAmount += subtotal
		orderItems = append(orderItems, models.OrderItem{
			ProductID:       item.ProductID,
			Quantity:        item.Quantity,
			PriceAtPurchase: product.Price,
		})
	}

	shippingJSON, err := json.Marshal(input.ShippingAddress)
	if err != nil {
		return nil, err
	}

	order := &models.Order{
		UserID:          userID,
		TotalAmount:     totalAmount,
		Status:          "pending",
		ShippingAddress: string(shippingJSON),
		PaymentMethod:   input.PaymentMethod,
		Notes:           input.Notes,
		Items:           orderItems,
	}

	if err := s.orderRepo.Create(order); err != nil {
		return nil, err
	}

	// Decrement stock
	for _, item := range cart.Items {
		_ = s.productRepo.DecrementStock(item.ProductID, item.Quantity)
	}

	// Clear cart
	_ = s.cartRepo.ClearCart(cart.ID)

	// Publish to RabbitMQ (non-blocking, best effort)
	if s.publisher != nil {
		payload, _ := json.Marshal(map[string]interface{}{
			"order_id":     order.ID,
			"user_id":      userID,
			"total_amount": totalAmount,
		})
		_ = s.publisher.Publish("order.processing", payload)
	}

	return order, nil
}

func (s *OrderService) GetUserOrders(userID uint) ([]models.Order, error) {
	return s.orderRepo.FindByUserID(userID)
}

func (s *OrderService) GetOrderByID(orderID, userID uint) (*models.Order, error) {
	return s.orderRepo.FindByID(orderID, userID)
}
