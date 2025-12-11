# FINAL FIX - EC2 पर ये Commands Run करें

## Problem:
- Container में OpenAI 1.37.0 और httpx 0.28.1 install है
- हमें OpenAI 1.12.0 और httpx 0.27.0 चाहिए

## Solution:

```bash
cd /path/to/backend-rag-client

# 1. Worker को completely stop करें (Ctrl+C)

# 2. Backend container stop करें
docker-compose stop backend

# 3. Container में जाकर packages uninstall करें
docker-compose run --rm backend pip uninstall -y openai httpx

# 4. Exact versions install करें
docker-compose run --rm backend pip install --no-cache-dir openai==1.12.0 httpx==0.27.0

# 5. Verify करें
docker-compose run --rm backend python3 -c "import openai; import httpx; print('OpenAI:', openai.__version__); print('httpx:', httpx.__version__)"
# Should show: OpenAI: 1.12.0 and httpx: 0.27.0

# 6. Backend start करें
docker-compose up -d backend

# 7. Wait 5 seconds
sleep 5

# 8. Fresh worker start करें
docker-compose exec backend python3 run_celery_worker.py
```

## Alternative (अगर ऊपर वाला काम न करे):

```bash
# Complete rebuild
docker-compose stop backend
docker-compose rm -f backend
docker-compose build --no-cache backend
docker-compose up -d backend
docker-compose exec backend python3 run_celery_worker.py
```

