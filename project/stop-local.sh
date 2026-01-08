#!/bin/bash

# ShopyFlow Local Development Stop Script

echo "🛑 Stopping ShopyFlow Local Development Environment"
echo "==================================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

# Function to stop a service
stop_service() {
    local pid_file=$1
    local service_name=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            kill "$pid"
            echo -e "${GREEN}✓${NC} Stopped $service_name (PID: $pid)"
        else
            echo -e "${RED}✗${NC} $service_name was not running"
        fi
        rm "$pid_file"
    else
        echo -e "${RED}✗${NC} $service_name PID file not found"
    fi
}

# Stop all services
stop_service "/tmp/shopyflow-backend.pid" "Backend"
stop_service "/tmp/shopyflow-queue.pid" "Queue Worker"
stop_service "/tmp/shopyflow-frontend.pid" "Frontend"

# Clean up log files (optional)
echo ""
read -p "Do you want to clear log files? (y/n): " clear_logs
if [ "$clear_logs" = "y" ] || [ "$clear_logs" = "Y" ]; then
    rm -f /tmp/shopyflow-backend.log
    rm -f /tmp/shopyflow-queue.log
    rm -f /tmp/shopyflow-frontend.log
    echo -e "${GREEN}✓${NC} Cleared log files"
fi

echo ""
echo -e "${GREEN}✨ All services stopped!${NC}"
echo ""
