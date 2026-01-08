#!/bin/bash

# ShopyFlow Quick Start Script
# This script helps you set up ShopyFlow quickly

set -e

echo "🚀 ShopyFlow Quick Start Setup"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if command -v docker &> /dev/null; then
    DOCKER_INSTALLED=true
    echo -e "${GREEN}✓${NC} Docker is installed"
else
    DOCKER_INSTALLED=false
    echo -e "${YELLOW}⚠${NC} Docker is not installed"
fi

# Check if Docker Compose is installed
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE_INSTALLED=true
    echo -e "${GREEN}✓${NC} Docker Compose is installed"
else
    DOCKER_COMPOSE_INSTALLED=false
    echo -e "${YELLOW}⚠${NC} Docker Compose is not installed"
fi

echo ""
echo "Choose installation method:"
echo "1) Docker (Recommended)"
echo "2) Manual Setup"
echo ""
read -p "Enter your choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    if [ "$DOCKER_INSTALLED" = false ] || [ "$DOCKER_COMPOSE_INSTALLED" = false ]; then
        echo -e "${RED}✗${NC} Docker or Docker Compose is not installed!"
        echo "Please install Docker Desktop from: https://www.docker.com/products/docker-desktop"
        exit 1
    fi
    
    echo ""
    echo "🐳 Setting up with Docker..."
    echo ""
    
    # Setup backend environment
    if [ ! -f "backend/.env" ]; then
        echo "Setting up backend environment..."
        cp backend/.env.example backend/.env
        echo -e "${GREEN}✓${NC} Backend .env created"
    else
        echo -e "${YELLOW}⚠${NC} Backend .env already exists, skipping..."
    fi
    
    # Setup frontend environment
    if [ ! -f "frontend/.env" ]; then
        echo "Setting up frontend environment..."
        cp frontend/.env.example frontend/.env
        echo -e "${GREEN}✓${NC} Frontend .env created"
    else
        echo -e "${YELLOW}⚠${NC} Frontend .env already exists, skipping..."
    fi
    
    echo ""
    echo "📝 Important: Update your .env files with your credentials:"
    echo "   - Stripe API keys (STRIPE_KEY, STRIPE_SECRET)"
    echo "   - HubSpot access token (HUBSPOT_ACCESS_TOKEN)"
    echo "   - Email provider credentials (MAIL_*)"
    echo ""
    read -p "Press Enter when you're ready to continue..."
    
    # Start Docker services
    echo ""
    echo "🏗️  Building Docker containers..."
    docker-compose build
    
    echo ""
    echo "🚀 Starting services..."
    docker-compose up -d
    
    echo ""
    echo "⏳ Waiting for services to be ready..."
    sleep 10
    
    echo ""
    echo "🗄️  Running database migrations..."
    docker-compose exec backend php artisan migrate --force
    
    echo ""
    read -p "Do you want to seed the database with demo data? (y/n): " seed_choice
    if [ "$seed_choice" = "y" ] || [ "$seed_choice" = "Y" ]; then
        docker-compose exec backend php artisan db:seed
        echo -e "${GREEN}✓${NC} Database seeded with demo data"
        echo ""
        echo "📧 Admin Login Credentials:"
        echo "   Email: admin@shopyflow.com"
        echo "   Password: password"
    fi
    
    echo ""
    echo -e "${GREEN}✨ Setup complete!${NC}"
    echo ""
    echo "🌐 Access your application:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:8000"
    echo ""
    echo "📚 Useful commands:"
    echo "   View logs: docker-compose logs -f"
    echo "   Stop services: docker-compose down"
    echo "   Restart services: docker-compose restart"
    echo ""
    
elif [ "$choice" = "2" ]; then
    echo ""
    echo "🔧 Manual Setup"
    echo ""
    
    # Check PHP
    if ! command -v php &> /dev/null; then
        echo -e "${RED}✗${NC} PHP is not installed!"
        exit 1
    fi
    echo -e "${GREEN}✓${NC} PHP is installed ($(php -v | head -n 1))"
    
    # Check Composer
    if ! command -v composer &> /dev/null; then
        echo -e "${RED}✗${NC} Composer is not installed!"
        exit 1
    fi
    echo -e "${GREEN}✓${NC} Composer is installed"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}✗${NC} Node.js is not installed!"
        exit 1
    fi
    echo -e "${GREEN}✓${NC} Node.js is installed ($(node -v))"
    
    # Check MySQL
    if ! command -v mysql &> /dev/null; then
        echo -e "${YELLOW}⚠${NC} MySQL client not found, make sure MySQL server is running"
    else
        echo -e "${GREEN}✓${NC} MySQL is installed"
    fi
    
    echo ""
    echo "📦 Installing backend dependencies..."
    cd backend
    composer install
    
    if [ ! -f ".env" ]; then
        cp .env.example .env
        php artisan key:generate
        echo -e "${GREEN}✓${NC} Backend .env created and key generated"
    else
        echo -e "${YELLOW}⚠${NC} Backend .env already exists"
    fi
    
    echo ""
    echo "📝 Update backend/.env with your database credentials and API keys"
    read -p "Press Enter when ready to continue..."
    
    echo ""
    echo "🗄️  Running database migrations..."
    php artisan migrate
    
    read -p "Do you want to seed the database with demo data? (y/n): " seed_choice
    if [ "$seed_choice" = "y" ] || [ "$seed_choice" = "Y" ]; then
        php artisan db:seed
        echo -e "${GREEN}✓${NC} Database seeded"
        echo ""
        echo "📧 Admin Login Credentials:"
        echo "   Email: admin@shopyflow.com"
        echo "   Password: password"
    fi
    
    cd ..
    
    echo ""
    echo "📦 Installing frontend dependencies..."
    cd frontend
    npm install
    
    if [ ! -f ".env" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓${NC} Frontend .env created"
    else
        echo -e "${YELLOW}⚠${NC} Frontend .env already exists"
    fi
    
    cd ..
    
    echo ""
    echo -e "${GREEN}✨ Setup complete!${NC}"
    echo ""
    echo "🚀 To start your application:"
    echo ""
    echo "Terminal 1 (Backend):"
    echo "   cd backend"
    echo "   php artisan serve"
    echo ""
    echo "Terminal 2 (Queue Worker):"
    echo "   cd backend"
    echo "   php artisan queue:work"
    echo ""
    echo "Terminal 3 (Frontend):"
    echo "   cd frontend"
    echo "   npm start"
    echo ""
    echo "Then visit:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:8000"
    echo ""
    
else
    echo -e "${RED}Invalid choice!${NC}"
    exit 1
fi

echo "📖 For more information, see README.md"
echo ""
