# Docker Services Start Guide

## Qdrant (Vector Database) Start Karein

### Method 1: Only Qdrant Start Karein

```bash
cd backend
docker-compose up -d qdrant
```

### Method 2: Sabhi Services Start Karein (Recommended)

```bash
cd backend
docker-compose up -d
```

Yeh sabhi services start karega:
- ✅ **PostgreSQL** (port 5432) - Main database
- ✅ **Qdrant** (ports 6333, 6334) - Vector database
- ✅ **Redis** (port 6379) - Celery broker
- ✅ **MinIO** (ports 9000, 9001) - Object storage

## Services Check Karein

### All Services Status

```bash
docker-compose ps
```

### Specific Service Status

```bash
# Qdrant check
docker-compose ps qdrant

# Redis check
docker-compose ps redis

# PostgreSQL check
docker-compose ps postgres

# MinIO check
docker-compose ps minio
```

## Services Stop Karein

### All Services Stop

```bash
docker-compose down
```

### Specific Service Stop

```bash
docker-compose stop qdrant
```

## Services Restart Karein

```bash
# All services restart
docker-compose restart

# Specific service restart
docker-compose restart qdrant
```

## Qdrant Access

### Web UI (Agar Available Ho)

- **URL**: `http://localhost:6333/dashboard`
- **API**: `http://localhost:6333`
- **Health Check**: `http://localhost:6333/health`

### Verify Qdrant Running

```bash
# Health check
curl http://localhost:6333/health

# Ya browser mein open karein
# http://localhost:6333/health
```

## Configuration

Qdrant configuration `.env` file mein:

```env
QDRANT_HOST=localhost
QDRANT_PORT=6333
QDRANT_API_KEY=  # Optional, local development mein nahi chahiye
```

## Troubleshooting

### Problem: "Port already in use"

**Solution:**
```bash
# Check kon sa process port use kar raha hai
netstat -ano | findstr :6333

# Ya Qdrant container stop karein
docker-compose stop qdrant
```

### Problem: "Container not starting"

**Solution:**
```bash
# Logs check karein
docker-compose logs qdrant

# Container restart karein
docker-compose restart qdrant
```

### Problem: "Connection refused"

**Solution:**
1. Qdrant container running hai? `docker-compose ps qdrant`
2. Port correct hai? Check `.env` file
3. Firewall issue? Port 6333 open hai?

## Quick Commands Summary

```bash
# Start all services
docker-compose up -d

# Start only Qdrant
docker-compose up -d qdrant

# Check status
docker-compose ps

# View logs
docker-compose logs qdrant

# Stop all
docker-compose down

# Restart Qdrant
docker-compose restart qdrant
```

## Services Ports

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Main database |
| Qdrant | 6333, 6334 | Vector database |
| Redis | 6379 | Celery broker |
| MinIO | 9000, 9001 | Object storage |

## Next Steps

1. ✅ Qdrant start karein: `docker-compose up -d qdrant`
2. ✅ Health check karein: `curl http://localhost:6333/health`
3. ✅ Backend server start karein: `python -m uvicorn app.main:app --reload`
4. ✅ Celery worker start karein: `python run_celery_worker.py`
5. ✅ Documents upload karein - embeddings Qdrant mein store honge!

## Important Notes

- **Qdrant data persistent hai** - `qdrant_data` volume mein store hota hai
- **Container restart** karne se data **nahi jayega**
- **Production mein** Qdrant API key set karein
- **Health checks** automatically run hote hain

