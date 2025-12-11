# Production Server Deployment Guide

## Production Server Pe Super Admin Create Karna

### Prerequisites

1. ✅ Server pe SSH access
2. ✅ Python 3.12+ installed
3. ✅ PostgreSQL database running
4. ✅ `.env` file configured with production database URL
5. ✅ All dependencies installed (`pip install -r requirements.txt`)

---

## Step 1: Server Pe Code Deploy Karein

### Option A: Git Clone (Recommended)

```bash
# Server pe SSH karein
ssh user@your-server.com

# Project directory mein jao
cd /path/to/your/project

# Code pull karein (agar already cloned hai)
git pull origin main

# Ya naya clone karein
git clone https://github.com/your-repo/rag-chat-client.git
cd rag-chat-client/backend
```

### Option B: Direct Upload

```bash
# Local machine se
scp -r backend/ user@server:/path/to/project/
```

---

## Step 2: Environment Variables Setup

Server pe `.env` file create/update karein:

```bash
cd backend
nano .env  # Ya vi/vim use karein
```

**Required Environment Variables:**

```env
# Database (Production)
DATABASE_URL=postgresql+asyncpg://username:password@db-host:5432/dbname

# JWT
JWT_SECRET_KEY=your-very-secure-secret-key-here
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Qdrant (Production)
QDRANT_HOST=your-qdrant-host
QDRANT_PORT=6333
QDRANT_API_KEY=your-api-key-if-needed

# S3/MinIO (Production)
S3_ENDPOINT_URL=https://your-s3-endpoint.com
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=your-bucket-name
S3_REGION=us-east-1

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# Redis (Production)
REDIS_URL=redis://your-redis-host:6379/0

# Application
ENVIRONMENT=production
LOG_LEVEL=INFO
FRONTEND_URL=https://your-frontend-domain.com
```

**Important:** Production ke liye strong secrets use karein!

---

## Step 3: Dependencies Install Karein

```bash
cd backend

# Virtual environment create karein (recommended)
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# Ya Windows pe: venv\Scripts\activate

# Dependencies install
pip install -r requirements.txt
```

---

## Step 4: Database Setup

### Database Create Karein (Agar nahi hai)

```bash
# PostgreSQL client se connect karein
psql -U postgres

# Database create karein
CREATE DATABASE aurous_db;
CREATE USER aurous_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE aurous_db TO aurous_user;
\q
```

### Migrations Run Karein

```bash
cd backend

# Alembic migrations
alembic upgrade head
```

---

## Step 5: Super Admin Create Karein

### Method 1: Interactive Script (Recommended) ✅

```bash
cd backend
python scripts/init_superadmin.py
```

**Script aap se input lega:**
```
Enter super admin email: admin@yourcompany.com
Enter password: ********
Confirm password: ********
```

### Method 2: Non-Interactive (Environment Variables Se)

Agar interactive input nahi chahiye, to script modify karein ya direct Python command use karein:

```bash
cd backend
python -c "
import asyncio
import sys
sys.path.insert(0, '.')
from scripts.init_superadmin import create_superadmin

email = 'admin@yourcompany.com'
password = 'YourSecurePassword123!'
asyncio.run(create_superadmin(email, password))
"
```

### Method 3: Direct Database Query (Advanced)

⚠️ **Not Recommended** - Sirf emergency cases mein use karein:

```sql
-- PostgreSQL se directly
INSERT INTO users (id, email, password_hash, role, is_active, created_at)
VALUES (
    gen_random_uuid(),
    'admin@yourcompany.com',
    '$2b$12$...',  -- bcrypt hash (generate using Python)
    'SUPER_ADMIN',
    true,
    NOW()
);
```

---

## Step 6: Verify Super Admin

```bash
# Database se check karein
psql -U aurous_user -d aurous_db

SELECT email, role, is_active FROM users WHERE role = 'SUPER_ADMIN';
```

---

## Step 7: Production Services Start Karein

### Backend Server (FastAPI)

```bash
cd backend

# Development mode (testing ke liye)
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Production mode (Gunicorn recommended)
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Celery Worker (Background Processing)

**Separate terminal/process mein:**

```bash
cd backend
python run_celery_worker.py
```

**Ya systemd service banaein (Linux):**

```bash
# /etc/systemd/system/aurous-celery.service
[Unit]
Description=Aurous Celery Worker
After=network.target

[Service]
User=your-user
WorkingDirectory=/path/to/project/backend
Environment="PATH=/path/to/venv/bin"
ExecStart=/path/to/venv/bin/python run_celery_worker.py
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# Service start karein
sudo systemctl enable aurous-celery
sudo systemctl start aurous-celery
```

---

## Step 8: Nginx Reverse Proxy (Optional but Recommended)

```nginx
# /etc/nginx/sites-available/aurous-backend
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Production Checklist

- [ ] Database created aur configured
- [ ] `.env` file with production values
- [ ] Dependencies installed
- [ ] Migrations run (`alembic upgrade head`)
- [ ] Super admin created
- [ ] Backend server running
- [ ] Celery worker running
- [ ] Qdrant/Redis/S3 services accessible
- [ ] Firewall rules configured
- [ ] SSL certificate (HTTPS)
- [ ] Monitoring/logging setup
- [ ] Backup strategy

---

## Security Best Practices

1. ✅ **Strong Passwords** - Super admin ke liye complex password
2. ✅ **Environment Variables** - `.env` file ko git mein commit mat karein
3. ✅ **HTTPS** - SSL certificate use karein
4. ✅ **Firewall** - Unnecessary ports close karein
5. ✅ **Database Security** - Strong database passwords
6. ✅ **API Keys** - Secure storage for OpenAI, S3, etc.
7. ✅ **Regular Updates** - Dependencies update karte rahein
8. ✅ **Backups** - Regular database backups

---

## Troubleshooting

### Problem: "Database connection error"

**Solution:**
```bash
# Database URL check karein
echo $DATABASE_URL

# PostgreSQL running hai?
sudo systemctl status postgresql

# Connection test
psql -U username -d dbname -h host
```

### Problem: "Module not found"

**Solution:**
```bash
# Virtual environment activated hai?
which python

# Dependencies install
pip install -r requirements.txt
```

### Problem: "Permission denied"

**Solution:**
```bash
# File permissions check
chmod +x scripts/init_superadmin.py

# Directory permissions
chmod -R 755 backend/
```

### Problem: "Super admin already exists"

**Solution:**
- Naya email use karein
- Ya existing super admin se login karein
- Ya database se delete karein (agar zarurat ho)

---

## Quick Commands Reference

```bash
# Super admin create
cd backend && python scripts/init_superadmin.py

# Database migrations
alembic upgrade head

# Server start (development)
python -m uvicorn app.main:app --reload

# Server start (production)
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker

# Celery worker
python run_celery_worker.py

# Check services
ps aux | grep uvicorn
ps aux | grep celery
```

---

## Next Steps After Deployment

1. ✅ Super admin se login karein
2. ✅ First client create karein
3. ✅ Client admin user create karein
4. ✅ Test document upload
5. ✅ Test Q&A functionality
6. ✅ Monitor logs aur errors
7. ✅ Setup automated backups

---

## Support

Agar koi issue aaye, to:
1. Logs check karein (`/var/log/` ya application logs)
2. Database connection verify karein
3. Environment variables check karein
4. Services status check karein

