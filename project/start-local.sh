#!/bin/bash

# ShopyFlow Local Development Start Script

set -e

echo "🚀 Starting ShopyFlow Local Development Environment"
echo "===================================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check if Redis is running
if ! pgrep -x "redis-server" > /dev/null; then
    echo -e "${YELLOW}⚠  Redis is not running. Starting Redis...${NC}"
    brew services start redis
    sleep 2
fi

echo -e "${GREEN}✓${NC} Redis is running"
echo ""

# Start Laravel backend in background
echo -e "${BLUE}📦 Starting Laravel Backend (http://localhost:8000)${NC}"
cd "$BACKEND_DIR"
php artisan serve > /tmp/shopyflow-backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > /tmp/shopyflow-backend.pid
sleep 2

# Start Laravel Queue Worker in background
echo -e "${BLUE}⚙️  Starting Queue Worker${NC}"
cd "$BACKEND_DIR"
php artisan queue:work > /tmp/shopyflow-queue.log 2>&1 &
QUEUE_PID=$!
echo $QUEUE_PID > /tmp/shopyflow-queue.pid
sleep 1

# Start React frontend in background  
echo -e "${BLUE}⚛️  Starting React Frontend (http://localhost:3000)${NC}"
cd "$FRONTEND_DIR"
npm start > /tmp/shopyflow-frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > /tmp/shopyflow-frontend.pid

echo ""
echo -e "${GREEN}✨ ShopyFlow is starting up!${NC}"
echo ""
echo "📝 Services:"
echo "   Backend API:  http://localhost:8000"
echo "   Frontend:     http://localhost:3000"
echo ""
echo "👤 Login Credentials:"
echo "   Email:    admin@shopyflow.com"
echo "   Password: password"
echo ""
echo "📊 Logs:"
echo "   Backend:  tail -f /tmp/shopyflow-backend.log"
echo "   Queue:    tail -f /tmp/shopyflow-queue.log"
echo "   Frontend: tail -f /tmp/shopyflow-frontend.log"
echo ""
echo "🛑 To stop all services, run: ./stop-local.sh"
echo ""
echo "⏳ Waiting for services to start..."
sleep 5

# Check if services are running
if kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${GREEN}✓${NC} Backend is running (PID: $BACKEND_PID)"
else
    echo -e "${YELLOW}⚠${NC} Backend failed to start. Check logs: tail -f /tmp/shopyflow-backend.log"
fi

if kill -0 $QUEUE_PID 2>/dev/null; then
    echo -e "${GREEN}✓${NC} Queue Worker is running (PID: $QUEUE_PID)"
else
    echo -e "${YELLOW}⚠${NC} Queue Worker failed to start. Check logs: tail -f /tmp/shopyflow-queue.log"
fi

if kill -0 $FRONTEND_PID 2>/dev/null; then
    echo -e "${GREEN}✓${NC} Frontend is running (PID: $FRONTEND_PID)"
else
    echo -e "${YELLOW}⚠${NC} Frontend failed to start. Check logs: tail -f /tmp/shopyflow-frontend.log"
fi

echo ""
echo -e "${GREEN}🎉 ShopyFlow is ready!${NC}"
echo ""
echo "Opening frontend in your browser..."
sleep 3
open http://localhost:3000

echo ""
echo "Press Ctrl+C to view logs, or run './stop-local.sh' to stop all services"
echo ""

# Follow frontend logs
tail -f /tmp/shopyflow-frontend.log
