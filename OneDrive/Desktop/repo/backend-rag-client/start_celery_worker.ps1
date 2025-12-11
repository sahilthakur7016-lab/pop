# Celery Worker Start Script for Windows PowerShell

Write-Host "🚀 Starting Celery Worker for Document Processing..." -ForegroundColor Green
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "❌ Virtual environment not found!" -ForegroundColor Red
    Write-Host "Please create virtual environment first:" -ForegroundColor Yellow
    Write-Host "   python -m venv venv" -ForegroundColor Gray
    Write-Host "   .\venv\Scripts\Activate.ps1" -ForegroundColor Gray
    Write-Host "   pip install -r requirements.txt" -ForegroundColor Gray
    exit 1
}

# Activate virtual environment
Write-Host "📦 Activating virtual environment..." -ForegroundColor Cyan
& .\venv\Scripts\Activate.ps1

# Check if Redis is running (optional check)
Write-Host "🔍 Checking Redis connection..." -ForegroundColor Cyan
try {
    $redisCheck = redis-cli ping 2>$null
    if ($redisCheck -eq "PONG") {
        Write-Host "✅ Redis is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Redis might not be running" -ForegroundColor Yellow
        Write-Host "   Start Redis with: docker-compose up -d redis" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Could not check Redis (might not be installed)" -ForegroundColor Yellow
    Write-Host "   Make sure Redis is running on localhost:6379" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📋 Starting Celery Worker..." -ForegroundColor Cyan
Write-Host "   This will process documents in the background" -ForegroundColor Gray
Write-Host "   Keep this terminal open while processing documents" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop the worker" -ForegroundColor Yellow
Write-Host ""

# Start Celery worker
python run_celery_worker.py

