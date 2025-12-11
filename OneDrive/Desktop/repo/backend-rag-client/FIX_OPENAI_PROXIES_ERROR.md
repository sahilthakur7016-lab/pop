# Fix OpenAI Proxies Error

## Problem
Error: `Client.__init__() got an unexpected keyword argument 'proxies'`

This happens when OpenAI client version is incompatible with httpx.

## Solution

### EC2 पर Fix करें:

**1. Container में httpx को exactly 0.27.0 पर downgrade करें:**
```bash
docker-compose exec backend pip install --no-cache-dir --force-reinstall httpx==0.27.0
docker-compose exec backend pip install --no-cache-dir --force-reinstall openai==1.12.0
```

**2. Verify करें:**
```bash
docker-compose exec backend python3 -c "import openai; print('OpenAI:', openai.__version__)"
```

**3. Backend restart करें:**
```bash
docker-compose restart backend
```

**4. Worker को completely stop करें और restart करें:**
```bash
# Worker terminal में Ctrl+C करें
# फिर नया worker start करें:
docker-compose exec backend python3 run_celery_worker.py
```

**5. Document upload फिर से try करें**

---

## Permanent Fix (Code में update):

`requirements.txt` में `openai==1.12.0` update हो गया है। अब container rebuild करें:

```bash
docker-compose stop backend
docker-compose rm -f backend
docker-compose build --no-cache backend
docker-compose up -d backend
docker-compose exec backend python3 run_celery_worker.py
```

---

## Note:
- OpenAI 1.37.0 में `proxies` argument support remove हो गया था
- OpenAI 1.12.0 stable version है जो properly काम करता है
- **httpx 0.28.0+ में `proxies` argument remove हो गया था** - इसलिए httpx==0.27.0 use करना जरूरी है
- अगर फिर भी error आए, तो worker को completely kill करें और restart करें

