# Complete Backend Startup Script
# यह script सभी required services start करेगा

Write-Host "🚀 Starting Aurous AI Backend - Complete Setup" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "❌ Virtual environment not found!" -ForegroundColor Red
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✅ Virtual environment created" -ForegroundColor Green
    Write-Host ""
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    & .\venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
    Write-Host ""
}

# Activate virtual environment
Write-Host "📦 Activating virtual environment..." -ForegroundColor Cyan
& .\venv\Scripts\Activate.ps1

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file with required environment variables." -ForegroundColor Yellow
    Write-Host "See HOW_TO_RUN_BACKEND.md for details." -ForegroundColor Yellow
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit
    }
} else {
    Write-Host "✅ .env file found" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔍 Checking Docker services..." -ForegroundColor Cyan

# Check Docker
$dockerRunning = docker ps 2>$null
if (-not $dockerRunning) {
    Write-Host "⚠️  Docker might not be running" -ForegroundColor Yellow
    Write-Host "Starting Docker services..." -ForegroundColor Yellow
    docker-compose up -d
    Write-Host "✅ Docker services started" -ForegroundColor Green
} else {
    Write-Host "✅ Docker is running" -ForegroundColor Green
    Write-Host "Checking required services..." -ForegroundColor Cyan
    
    # Check Redis
    try {
        $redisCheck = redis-cli ping 2>$null
        if ($redisCheck -eq "PONG") {
            Write-Host "✅ Redis is running" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Redis not responding, starting..." -ForegroundColor Yellow
            docker-compose up -d redis
            Start-Sleep -Seconds 3
        }
    } catch {
        Write-Host "⚠️  Starting Redis..." -ForegroundColor Yellow
        docker-compose up -d redis
        Start-Sleep -Seconds 3
    }
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "📋 STARTUP INSTRUCTIONS" -ForegroundColor Yellow
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend को properly run करने के लिए आपको 2 terminals चाहिए:" -ForegroundColor White
Write-Host ""
Write-Host "TERMINAL 1 (Main Server):" -ForegroundColor Cyan
Write-Host "   यह terminal में main FastAPI server चलेगा" -ForegroundColor Gray
Write-Host "   Command: uvicorn app.main:app --reload" -ForegroundColor White
Write-Host ""
Write-Host "TERMINAL 2 (Celery Worker) - COMPULSORY:" -ForegroundColor Cyan
Write-Host "   यह terminal में Celery worker चलेगा" -ForegroundColor Gray
Write-Host "   Command: python run_celery_worker.py" -ForegroundColor White
Write-Host "   ⚠️  यह COMPULSORY है document processing के लिए!" -ForegroundColor Yellow
Write-Host ""
Write-Host "TERMINAL 3 (Optional - Stuck Documents Fix):" -ForegroundColor Cyan
Write-Host "   केवल तब चलाएं जब documents stuck हों" -ForegroundColor Gray
Write-Host "   Command: python fix_stuck_documents.py" -ForegroundColor White
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Ask user what they want to start
Write-Host "क्या आप चाहते हैं कि मैं Main Server start कर दूं?" -ForegroundColor Yellow
$startServer = Read-Host "Start Main Server? (y/n)"

if ($startServer -eq "y") {
    Write-Host ""
    Write-Host "🚀 Starting Main Server..." -ForegroundColor Green
    Write-Host "📍 Server will be available at: http://localhost:8000" -ForegroundColor Cyan
    Write-Host "📚 API Docs will be available at: http://localhost:8000/docs" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: अब नया terminal खोलें और Celery Worker start करें!" -ForegroundColor Yellow
    Write-Host "   Command: python run_celery_worker.py" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    
    # Start the server
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
} else {
    Write-Host ""
    Write-Host "📝 Manual Commands:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Terminal 1 - Main Server:" -ForegroundColor Yellow
    Write-Host "   uvicorn app.main:app --reload" -ForegroundColor White
    Write-Host ""
    Write-Host "Terminal 2 - Celery Worker (COMPULSORY):" -ForegroundColor Yellow
    Write-Host "   python run_celery_worker.py" -ForegroundColor White
    Write-Host ""
    Write-Host "Terminal 3 - Fix Stuck Documents (Optional):" -ForegroundColor Yellow
    Write-Host "   python fix_stuck_documents.py" -ForegroundColor White
    Write-Host ""
}

