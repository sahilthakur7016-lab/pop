# Database Creation Guide

## Problem
Database `eng_client_db` exist nahi karta, isliye super admin create nahi ho raha.

## Solution: pgAdmin se Database Create Karein

### Method 1: pgAdmin UI se (Easiest)

1. **pgAdmin open karein** (jo aapke paas already open hai)

2. **Left panel mein:**
   - `PostgreSQL 15` expand karein
   - `Databases` par right-click karein
   - `Create` → `Database...` select karein

3. **Database dialog box mein:**
   - **General tab:**
     - Database: `eng_client_db` (ya jo bhi aapka database name hai)
     - Owner: `aurous` (ya aapka PostgreSQL user)
   
   - **Save** button click karein

4. **Database create ho jayega!**

### Method 2: SQL Query se

1. **pgAdmin mein Query Tool open karein:**
   - Left panel mein `PostgreSQL 15` → `Databases` → `postgres` par right-click
   - `Query Tool` select karein

2. **Yeh SQL query run karein:**
   ```sql
   CREATE DATABASE eng_client_db;
   ```

3. **Execute button click karein** (F5)

### Method 3: Docker Compose se (Agar Docker use kar rahe hain)

Agar aap Docker use kar rahe hain, to database automatically create ho jana chahiye. Check karein:

```bash
docker-compose up -d postgres
```

Docker Compose mein database name `aurous_db` hai. Agar aap `.env` file mein `eng_client_db` use kar rahe hain, to:

**Option A:** `.env` file update karein:
```
DATABASE_URL=postgresql+asyncpg://aurous:aurous_password@localhost:5432/aurous_db
```

**Option B:** Ya phir `aurous_db` database create karein pgAdmin se.

## Database Name Check Karein

Aapka `.env` file mein `DATABASE_URL` check karein:

```bash
# .env file location: backend/.env
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/database_name
```

Database name jo `.env` mein hai, wahi create karna hoga.

## After Database Creation

1. **Database create hone ke baad:**
   ```bash
   python create_db.py
   ```
   (Yeh tables create karega - agar already nahi hain)

2. **Phir super admin create karein:**
   ```bash
   python scripts/init_superadmin.py
   ```

## Troubleshooting

### Problem: "password authentication failed"

**Solution:**
- `.env` file mein correct PostgreSQL username aur password check karein
- Docker use kar rahe hain? To `aurous` / `aurous_password` use karein
- Local PostgreSQL? To aapka actual username/password use karein

### Problem: "database does not exist"

**Solution:**
- Database manually create karein (pgAdmin se)
- Ya `.env` file mein database name check karein aur match karein

### Problem: "connection refused"

**Solution:**
- PostgreSQL running hai? Check karein
- Docker use kar rahe hain? `docker-compose up -d postgres`
- Port 5432 open hai?

## Quick SQL Commands (pgAdmin Query Tool)

```sql
-- Database create karein
CREATE DATABASE eng_client_db;

-- Database check karein
SELECT datname FROM pg_database WHERE datname = 'eng_client_db';

-- User create karein (agar zaroorat ho)
CREATE USER aurous WITH PASSWORD 'aurous_password';
GRANT ALL PRIVILEGES ON DATABASE eng_client_db TO aurous;
```

## Next Steps

1. ✅ Database create karein (pgAdmin se)
2. ✅ `python create_db.py` run karein (tables create honge)
3. ✅ `python scripts/init_superadmin.py` run karein (super admin create hoga)
4. ✅ Frontend se login karein!

