# Celery Worker Setup Guide

## Document Processing के लिए Celery Worker चलाना

### ⚠️ Windows Users के लिए Important Note

Windows पर commands run करते समय:
- `uvicorn` की जगह `python -m uvicorn` use करें
- `celery` की जगह `python -m celery` या `python run_celery_worker.py` use करें
- Scripts PATH में नहीं होने की वजह से direct commands काम नहीं करते

Document upload करने के बाद, document automatically process होने के लिए **Celery worker** चलना जरूरी है।

### Step 1: Redis चेक करें

Redis running होना चाहिए (Celery के लिए जरूरी):

```bash
# Docker Compose से Redis start करें (अगर नहीं चल रहा)
docker-compose up -d redis

# या Redis manually install करें और start करें
```

### Step 2: Celery Worker Start करें

**नया terminal window खोलें** और worker start करें:

```bash
# Option 1: Script use करें
python run_celery_worker.py

# Option 2: Direct command
celery -A app.workers.celery_app worker --loglevel=info --pool=solo
```

**Note:** Windows पर `--pool=solo` use करना जरूरी है।

### Step 3: Verify Worker Running

Worker start होने पर आपको दिखेगा:
```
[tasks]
  . process_document
```

### Step 4: Document Upload करें

1. Main server चल रहा होना चाहिए (`python -m uvicorn app.main:app --reload`)
2. Document upload करें via API
3. Document status `PROCESSING` होगा
4. Celery worker automatically document process करेगा
5. Processing complete होने पर status `READY` हो जाएगा

### Troubleshooting

**Problem:** Document `PROCESSING` status में stuck है

**Solutions:**
1. ✅ Celery worker running है या नहीं check करें
2. ✅ Redis running है या नहीं check करें: `redis-cli ping`
3. ✅ Worker logs check करें - errors दिखेंगे
4. ✅ Document status check करें - `ERROR` status में error message होगा

**Problem:** Worker start नहीं हो रहा

**Solutions:**
1. Redis connection check करें
2. `.env` file में `REDIS_URL` correct है या नहीं
3. Dependencies installed हैं या नहीं: `pip install celery redis`

### Quick Commands

```bash
# Redis check
redis-cli ping

# Worker start (Windows)
python run_celery_worker.py
# या direct command:
python -m celery -A app.workers.celery_app worker --loglevel=info --pool=solo

# Worker start (Linux/Mac)
celery -A app.workers.celery_app worker --loglevel=info

# Worker logs देखने के लिए (Windows)
python -m celery -A app.workers.celery_app worker --loglevel=debug --pool=solo
```

### Important Notes

- **Celery worker को separate terminal में चलाना होगा**
- Main server और worker दोनों simultaneously चलने चाहिए
- Worker बंद करने के लिए `Ctrl+C` press करें
- Document processing background में होता है, इसलिए worker चलना जरूरी है

