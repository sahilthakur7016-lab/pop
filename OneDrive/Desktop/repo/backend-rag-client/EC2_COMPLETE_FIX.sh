#!/bin/bash
# Complete Fix Script for EC2 - Run this on EC2 server

echo "🚀 Starting Complete Fix for OpenAI Proxies Error..."

cd /path/to/backend-rag-client || exit 1

# 1. Stop worker (if running)
echo "📋 Step 1: Stopping worker..."
pkill -f "run_celery_worker.py" || true

# 2. Pull latest code
echo "📋 Step 2: Pulling latest code..."
git pull origin main

# 3. Stop backend container
echo "📋 Step 3: Stopping backend container..."
docker-compose stop backend

# 4. Remove backend container
echo "📋 Step 4: Removing backend container..."
docker-compose rm -f backend

# 5. Rebuild backend container (no cache - to use new requirements.txt)
echo "📋 Step 5: Rebuilding backend container (this may take a few minutes)..."
docker-compose build --no-cache backend

# 6. Start backend
echo "📋 Step 6: Starting backend container..."
docker-compose up -d backend

# 7. Wait for backend to be ready
echo "📋 Step 7: Waiting for backend to be ready..."
sleep 10

# 8. Verify versions
echo "📋 Step 8: Verifying installed versions..."
echo "OpenAI version:"
docker-compose exec backend python3 -c "import openai; print(openai.__version__)"
echo "httpx version:"
docker-compose exec backend python3 -c "import httpx; print(httpx.__version__)"

# 9. Start worker
echo "📋 Step 9: Starting Celery worker..."
echo "⚠️  IMPORTANT: Keep this terminal open! Run worker in a separate terminal:"
echo "   docker-compose exec backend python3 run_celery_worker.py"

echo "✅ Fix complete! Now start the worker in a separate terminal."

