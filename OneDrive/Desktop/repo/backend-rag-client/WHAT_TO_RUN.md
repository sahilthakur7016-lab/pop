# Backend Run करते समय क्या Compulsory है?

## ✅ COMPULSORY (जरूरी) - हमेशा चलाना होगा

### 1. Main Server (Terminal 1)
```powershell
uvicorn app.main:app --reload
```
**क्यों जरूरी:** API server, सभी endpoints के लिए

### 2. Celery Worker (Terminal 2) - ⚠️ बहुत जरूरी!
```powershell
python run_celery_worker.py
```
**क्यों जरूरी:** 
- Documents process करने के लिए
- Background tasks run करने के लिए
- **बिना worker के documents हमेशा PROCESSING में stuck रहेंगे!**

---

## ❌ OPTIONAL (वैकल्पिक) - केवल जरूरत पड़ने पर

### 3. Fix Stuck Documents (Terminal 3)
```powershell
python fix_stuck_documents.py
```
**कब चलाएं:**
- केवल तब जब documents stuck हों
- Regular running के लिए नहीं चलाना है
- एक बार run करके stuck documents fix करें

---

## 🚀 Quick Start (Recommended)

### Option 1: Complete Startup Script
```powershell
cd backend
.\start_backend_complete.ps1
```

### Option 2: Manual (2 Terminals)

**Terminal 1:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

**Terminal 2 (नया terminal खोलें):**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python run_celery_worker.py
```

---

## 📋 Complete Setup Checklist

### Before Starting:
- [ ] Docker services running (`docker-compose up -d`)
- [ ] Virtual environment activated
- [ ] `.env` file configured
- [ ] Dependencies installed (`pip install -r requirements.txt`)

### While Running:
- [ ] **Terminal 1:** Main server running (`uvicorn app.main:app --reload`)
- [ ] **Terminal 2:** Celery worker running (`python run_celery_worker.py`) ⚠️ COMPULSORY

### If Documents Stuck:
- [ ] **Terminal 3:** Run fix script (`python fix_stuck_documents.py`)

---

## 🎯 Summary

| Script | Compulsory? | When to Run |
|--------|-------------|-------------|
| `uvicorn app.main:app --reload` | ✅ Yes | हमेशा (Terminal 1) |
| `python run_celery_worker.py` | ✅ **Yes** | हमेशा (Terminal 2) |
| `python fix_stuck_documents.py` | ❌ No | केवल stuck documents fix करने के लिए |

---

## ⚠️ Important Notes

1. **Celery Worker बिना documents process नहीं होंगे!**
   - Worker नहीं चल रहा = Documents stuck रहेंगे
   - Worker चल रहा = Documents automatically process होंगे

2. **2 Terminals जरूरी हैं:**
   - Terminal 1: Main Server
   - Terminal 2: Celery Worker
   - दोनों simultaneously चलने चाहिए

3. **Fix Script केवल जरूरत पड़ने पर:**
   - Regular running के लिए नहीं
   - केवल stuck documents fix करने के लिए

---

## 🔧 Troubleshooting

### Problem: Documents stuck in PROCESSING
**Solution:** Celery worker start करें (Terminal 2)

### Problem: Worker start नहीं हो रहा
**Solution:** 
1. Redis check करें: `redis-cli ping`
2. `.env` में `REDIS_URL` check करें

### Problem: Server start नहीं हो रहा
**Solution:**
1. Virtual environment activated है या नहीं
2. Dependencies installed हैं या नहीं
3. `.env` file exists है या नहीं

---

**सारांश: Main Server + Celery Worker = Compulsory! 🚀**

