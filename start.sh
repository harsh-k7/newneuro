#!/bin/bash

# Neuroo Application Startup Script
echo "🧠 Starting Neuroo - People-to-Startup Platform..."

# Function to check if a service is running
check_service() {
    if pgrep -f "$1" > /dev/null; then
        echo "✅ $2 is already running"
        return 0
    else
        echo "❌ $2 is not running"
        return 1
    fi
}

# Function to start a service
start_service() {
    echo "🚀 Starting $1..."
    $2 &
    echo "✅ $1 started"
}

# Set environment variables if .env exists
if [ -f ".env" ]; then
    echo "📋 Loading environment variables from .env"
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "⚠️  No .env file found. Using default environment variables."
fi

# Set default environment variables
export NODE_ENV=${NODE_ENV:-development}
export PORT=${PORT:-8000}
export AI_SERVICE_PORT=${AI_SERVICE_PORT:-8001}
export DATABASE_URL=${DATABASE_URL:-postgresql://localhost:5432/neuroo}
export JWT_SECRET=${JWT_SECRET:-supersecretkey}

echo "🔧 Environment: $NODE_ENV"
echo "🔧 Backend Port: $PORT"
echo "🔧 AI Service Port: $AI_SERVICE_PORT"

# Install Python dependencies for AI service
if [ ! -d "ai-service/venv" ]; then
    echo "🐍 Setting up Python virtual environment..."
    cd ai-service
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    
    # Download spaCy model
    echo "📥 Downloading spaCy language model..."
    python -m spacy download en_core_web_sm
    
    cd ..
    echo "✅ Python environment setup complete"
fi

# Install Node.js dependencies for backend
if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing Node.js backend dependencies..."
    cd server
    npm install
    cd ..
    echo "✅ Backend dependencies installed"
fi

# Install Node.js dependencies for frontend
if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing React frontend dependencies..."
    cd client
    npm install
    cd ..
    echo "✅ Frontend dependencies installed"
fi

# Start AI Service
if ! check_service "ai-service/app.py" "AI Service"; then
    start_service "AI Service" "cd ai-service && source venv/bin/activate && python app.py"
    sleep 3
fi

# Start Backend API
if ! check_service "server/app.js" "Backend API"; then
    start_service "Backend API" "cd server && npm start"
    sleep 3
fi

# Start Frontend (React)
if ! check_service "client.*start" "Frontend"; then
    start_service "Frontend" "cd client && npm start"
    sleep 3
fi

# Wait a moment for services to start
sleep 5

echo ""
echo "🎉 Neuroo Platform Started Successfully!"
echo ""
echo "🌐 Services:"
echo "   Frontend (React):  http://localhost:5000"
echo "   Backend API:       http://localhost:$PORT"
echo "   AI Service:        http://localhost:$AI_SERVICE_PORT"
echo ""
echo "📊 Health Checks:"
curl -s http://localhost:$PORT/health > /dev/null && echo "   ✅ Backend API: Healthy" || echo "   ❌ Backend API: Not responding"
curl -s http://localhost:$AI_SERVICE_PORT/health > /dev/null && echo "   ✅ AI Service: Healthy" || echo "   ❌ AI Service: Not responding"
echo ""
echo "🛑 To stop all services: pkill -f 'neuroo\\|react-scripts\\|node.*server\\|python.*ai-service'"
echo ""
echo "📝 Logs:"
echo "   Backend: server/logs/"
echo "   AI Service: ai-service/logs/"
echo ""
echo "🔍 Troubleshooting:"
echo "   - Check database connection in server/config/database.js"
echo "   - Verify environment variables in .env file"
echo "   - Ensure Python 3.8+ and Node.js 16+ are installed"
echo ""

# Keep the script running to monitor services
trap 'echo "🛑 Shutting down Neuroo services..."; pkill -f "neuroo\\|react-scripts\\|node.*server\\|python.*ai-service"; exit 0' INT

echo "👀 Monitoring services... (Press Ctrl+C to stop all services)"

# Monitor services and restart if they fail
while true do
    sleep 30
    
    # Check AI Service
    if ! check_service "ai-service/app.py" "AI Service" > /dev/null; then
        echo "🔄 Restarting AI Service..."
        start_service "AI Service" "cd ai-service && source venv/bin/activate && python app.py"
    fi
    
    # Check Backend API
    if ! check_service "server/app.js" "Backend API" > /dev/null; then
        echo "🔄 Restarting Backend API..."
        start_service "Backend API" "cd server && npm start"
    fi
    
    # Check Frontend
    if ! check_service "client.*start" "Frontend" > /dev/null; then
        echo "🔄 Restarting Frontend..."
        start_service "Frontend" "cd client && npm start"
    fi
done
