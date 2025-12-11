# Qdrant Server Start Karne Ke Steps

## Option 1: Docker Compose (Recommended)

### Step 1: Docker Desktop Install Karo
1. Download Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Install karo aur system restart karo
3. Docker Desktop start karo

### Step 2: Qdrant Start Karo
```bash
# Only Qdrant start karo
docker-compose up -d qdrant

# Ya sab services start karo
docker-compose up -d
```

### Step 3: Verify Qdrant Running
```bash
# Check status
docker ps

# Health check
# Browser mein open karo: http://localhost:6333/dashboard
```

---

## Option 2: Qdrant Manually Install (Docker Ke Bina)

### Windows ke liye:

1. **Qdrant Download Karo:**
   - Download from: https://github.com/qdrant/qdrant/releases
   - Windows executable download karo

2. **Qdrant Run Karo:**
   ```bash
   # Extract aur run karo
   qdrant.exe
   ```

3. **Ya Docker Alternative:**
   - Podman use karo (Docker alternative)
   - Ya WSL2 install karo aur usme Docker use karo

---

## Quick Check Commands

```bash
# Qdrant running hai ya nahi check karo
# Browser mein: http://localhost:6333/dashboard

# Ya PowerShell mein:
Invoke-WebRequest -Uri http://localhost:6333/health
```

---

## Important Notes

- Qdrant port: `6333` (HTTP API)
- Qdrant dashboard: `http://localhost:6333/dashboard`
- Qdrant running hone ke baad document processing automatically kaam karega

---

## Troubleshooting

**Problem:** Docker command nahi mil raha
**Solution:** Docker Desktop install karo aur restart karo

**Problem:** Port 6333 already in use
**Solution:** 
```bash
# Check kya port use ho raha hai
netstat -ano | findstr :6333
# Process kill karo agar zarurat ho
```

**Problem:** Qdrant start nahi ho raha
**Solution:** 
- Docker Desktop running hai ya nahi check karo
- Docker logs check karo: `docker-compose logs qdrant`

