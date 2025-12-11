# Redis Connection Fix Guide

## Problem
Error: `Error 99 connecting to localhost:6379. Cannot assign requested address`

## Root Cause
Backend Redis से connect नहीं कर पा रहा क्योंकि:
1. Redis container running नहीं है, या
2. Backend और Redis same network में नहीं हैं

## Quick Fix (EC2 पर)

### Step 1: Redis Container Check करें

```bash
cd /path/to/backend-rag-client
docker-compose ps redis
```

**अगर Redis running नहीं है:**
```bash
docker-compose up -d redis
```

### Step 2: Redis Connection Test करें

```bash
# Redis ping करें
docker-compose exec redis redis-cli ping
# Should return: PONG

# या host से
redis-cli -h localhost -p 6379 ping
```

### Step 3: Backend .env File Check करें

`.env` file में `REDIS_URL` check करें:

**अगर backend Docker में चल रहा है:**
```env
REDIS_URL=redis://redis:6379/0
```

**अगर backend host पर चल रहा है (EC2 directly):**
```env
REDIS_URL=redis://localhost:6379/0
# या
REDIS_URL=redis://127.0.0.1:6379/0
```

### Step 4: Backend Restart करें

```bash
# Docker में है तो
docker-compose restart backend

# या manually चला रहे हैं तो
# Stop करें (Ctrl+C) और फिर start करें
```

## Complete Setup (EC2 पर)

### Option A: All Services Docker Compose में

```bash
cd /path/to/backend-rag-client

# 1. All services start करें
docker-compose up -d

# 2. Check सभी services running हैं
docker-compose ps

# 3. Backend service add करें docker-compose.yml में (अगर नहीं है)
# 4. Backend restart करें
docker-compose restart backend
```

### Option B: Backend Host पर, Services Docker में

```bash
# 1. Services start करें
docker-compose up -d postgres redis qdrant minio

# 2. .env file में set करें:
REDIS_URL=redis://localhost:6379/0
QDRANT_HOST=localhost
QDRANT_PORT=6333
DATABASE_URL=postgresql+asyncpg://aurous:aurous_password@localhost:5432/aurous_db
S3_ENDPOINT_URL=http://localhost:9000

# 3. Backend start करें
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Verify Fix

```bash
# 1. Redis accessible है?
curl http://localhost:6379
# या
redis-cli -h localhost -p 6379 ping

# 2. Backend logs check करें
docker-compose logs backend
# या अगर manually चला रहे हैं तो console output देखें

# 3. Document upload try करें
# Error नहीं आना चाहिए
```

## Common Issues

### Issue 1: "Connection refused"
**Solution:** Redis container start करें
```bash
docker-compose up -d redis
```

### Issue 2: "Cannot assign requested address"
**Solution:** 
- Check Redis port exposed है: `docker-compose ps redis`
- Check `.env` में correct `REDIS_URL` है
- Backend restart करें

### Issue 3: Backend Docker में है लेकिन Redis connect नहीं कर पा रहा
**Solution:** 
- `REDIS_URL=redis://redis:6379/0` use करें (service name)
- Same docker-compose network में होना चाहिए

## Quick Commands

```bash
# Redis start
docker-compose up -d redis

# Redis check
docker-compose ps redis
docker-compose logs redis

# Redis test
docker-compose exec redis redis-cli ping

# All services start
docker-compose up -d

# Backend restart
docker-compose restart backend
```

