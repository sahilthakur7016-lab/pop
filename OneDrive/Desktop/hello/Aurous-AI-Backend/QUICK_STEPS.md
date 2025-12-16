# Quick Steps - Super Admin के बाद

## ✅ Already Done:
- Database created
- Tables created
- Super Admin created (`meander@gmail.com`)

---

## ⚠️ IMPORTANT: Document Processing के लिए

**Documents process होने के लिए Celery Worker चलना जरूरी है!**

अगर worker नहीं चल रहा, तो documents हमेशा "PROCESSING" status में stuck रहेंगे।

**Worker start करने के लिए:** `FIX_PROCESSING_STATUS.md` देखें

---

## 🔥 अब करना है (क्रम से):

### 1️⃣ Services Start करें (Redis, Qdrant, etc.)
```powershell
docker-compose up -d
```

### 2️⃣ Main Server Start करें
```powershell
uvicorn app.main:app --reload
```

### 3️⃣ Celery Worker Start करें (नया Terminal)
```powershell
# Terminal 2 में:
cd backend
.\venv\Scripts\Activate.ps1
python run_celery_worker.py
```

**⚠️ Important:** Worker चलना जरूरी है, नहीं तो documents process नहीं होंगे!

### 4️⃣ Browser में खोलें
```
http://localhost:8000/docs
```

### 5️⃣ Login करें
- `/api/auth/login` endpoint
- Email: `meander@gmail.com`
- Password: आपका password
- Token copy करें

### 6️⃣ Authorize करें
- Top-right में "Authorize" 🔒 button
- Token paste करें (Bearer के बिना)
- "Authorize" click करें

### 7️⃣ Client Create करें
- `/api/clients` endpoint
- Dummy data paste करें
- "Execute" click करें
- Response में `id` (client_id) copy करें

### 8️⃣ CLIENT_ADMIN User Create करें
- `/api/users` POST endpoint
- Request body में data paste करें (नीचे देखें)
- "Execute" click करें

---

## 📋 Dummy Data for Client:

```json
{
  "name": "Acme Corporation",
  "logo_url": "https://example.com/logos/acme.png",
  "plan": "PREMIUM",
  "document_limit": "10000",
  "user_limit": "50",
  "questions_per_month_limit": "5000"
}
```

---

## 📋 Dummy Data for CLIENT_ADMIN User:

```json
{
  "email": "clientadmin@acme.com",
  "password": "SecurePassword123!",
  "role": "CLIENT_ADMIN",
  "client_id": "paste_client_id_from_step_5_here"
}
```

**Important:**
- `client_id` में Step 5 में मिला client ID paste करें
- `password` में strong password डालें
- `email` unique होना चाहिए

---

## 🐍 Alternative: Python Script से User Create करें

```powershell
# Script edit करें (client_id और email update करें)
python scripts/create_client_admin.py
```

---

**Step 5 से शुरू करें!**

---

## 📚 Important Documents:

- **Document Processing Fix:** `FIX_PROCESSING_STATUS.md` - अगर documents PROCESSING में stuck हैं
- **User Creation:** `CREATE_CLIENT_ADMIN_USER.md` - CLIENT_ADMIN user बनाने के लिए
- **Backend Setup:** `HOW_TO_RUN_BACKEND.md` - Complete setup guide

