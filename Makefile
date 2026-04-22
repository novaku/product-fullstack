# ============================================================
# PeripheralStore — Root Makefile
# ============================================================
.PHONY: dev down run-backend run-frontend build seed test tidy migrate \
        infra-up infra-down infra-logs clean help

SHELL = /bin/bash

# ---------------------------------------------------------------------------
# Read DB connection values from the local YAML config (no .env needed).
# The helper extracts the value of <key> from the `db:` block in local.yaml.
# ---------------------------------------------------------------------------
_LOCAL_CFG  = backend/config/local.yaml
db_val       = $(shell grep -A20 '^db:' $(_LOCAL_CFG) | grep '^\s*$(1):' | head -1 | sed 's/.*:[[:space:]]*//' | tr -d '"')

DB_HOST     := $(call db_val,host)
DB_PORT     := $(call db_val,port)
DB_USER     := $(call db_val,user)
DB_PASSWORD := $(call db_val,password)
DB_NAME     := $(call db_val,name)

COMPOSE_FILE = docker-compose.yml
BINARY_DIR   = backend/bin
BINARY_NAME  = server

## dev: Start infra, backend & frontend; auto-open browser when API is ready
dev: infra-up
	@echo ">> Starting backend and frontend (Ctrl+C to stop all)..."
	@( \
		trap 'echo; echo ">> Stopping all services..."; kill $$(jobs -p) 2>/dev/null; exit 0' INT TERM; \
		(cd backend && APP_ENV=local go run ./cmd/server/main.go) & \
		(cd frontend && npm run dev) & \
		echo ">> Waiting for API at http://localhost:8080/api/v1/health ..."; \
		until curl -sf http://localhost:8080/api/v1/health > /dev/null 2>&1; do sleep 1; done; \
		echo ">> API ready! Opening browser at http://localhost:5173"; \
		open http://localhost:5173; \
		wait \
	)

## down: Stop all services (backend, frontend, and Docker infra)
down:
	@echo ">> Stopping all services..."
	@pkill -f "go run ./cmd/server/main.go" 2>/dev/null || true
	@pkill -f "vite"                         2>/dev/null || true
	@docker-compose -f $(COMPOSE_FILE) down
	@echo ">> All services stopped"

## run-backend: Run only the backend API server (local config)
run-backend:
	cd backend && APP_ENV=local go run ./cmd/server/main.go

## run-frontend: Run only the frontend dev server
run-frontend:
	cd frontend && npm run dev

## build: Compile backend binary to backend/bin/server
build:
	@mkdir -p $(BINARY_DIR)
	cd backend && APP_ENV=local go build -ldflags="-s -w" -o ../$(BINARY_DIR)/$(BINARY_NAME) ./cmd/server/main.go
	@echo "Built $(BINARY_DIR)/$(BINARY_NAME)"

## seed: Seed 300 products into the database (local config)
seed:
	cd backend && APP_ENV=local go run ./seeder/main.go

## test: Run all backend tests
test:
	cd backend && APP_ENV=local go test ./... -v -timeout 60s

## tidy: Tidy Go modules
tidy:
	cd backend && go mod tidy

## migrate: Apply DB schema via mysql CLI (reads from backend/config/local.yaml)
migrate:
	mysql -h $(DB_HOST) -P $(DB_PORT) -u $(DB_USER) -p$(DB_PASSWORD) $(DB_NAME) \
		< backend/migrations/001_schema.sql
	@echo "Schema applied to $(DB_NAME)"

## infra-up: Start Docker infrastructure (RabbitMQ only — MySQL and Redis run locally)
infra-up:
	docker-compose -f $(COMPOSE_FILE) up -d
	@echo ">> Infrastructure started"

## infra-down: Stop Docker infrastructure (RabbitMQ)
infra-down:
	docker-compose -f $(COMPOSE_FILE) down
	@echo ">> Infrastructure stopped"

## infra-logs: Tail logs from all infrastructure containers
infra-logs:
	docker-compose -f $(COMPOSE_FILE) logs -f

## clean: Remove compiled binaries
clean:
	@rm -rf $(BINARY_DIR)
	@echo "Cleaned $(BINARY_DIR)/"

## help: Show available targets
help:
	@echo "Usage: make <target>"
	@echo ""
	@echo "Targets:"
	@grep -E '^## ' Makefile | sed 's/## /  /'
