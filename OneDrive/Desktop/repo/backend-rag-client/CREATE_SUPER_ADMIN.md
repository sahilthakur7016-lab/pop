# Super Admin Creation Guide

## Overview

Super Admin user **frontend se create nahi hota**. Yeh security ke liye backend script se manually create karna padta hai.

## Super Admin Creation Methods

### Method 1: Interactive Script (Recommended) ✅

Ye script aap se email aur password input legi:

```bash
cd backend
python scripts/init_superadmin.py
```

**Steps:**
1. Script run karein
2. Email enter karein (e.g., `admin@aurous.com`)
3. Password enter karein (minimum 8 characters)
4. Password confirm karein
5. Super admin create ho jayega!

**Example:**
```
Enter super admin email: admin@aurous.com
Enter password: ********
Confirm password: ********
Super admin created successfully!
Email: admin@aurous.com
User ID: <uuid>
```

### Method 2: Simple Script (Quick Setup)

Ye script hardcoded credentials se super admin create karega (development ke liye):

```bash
cd backend
python scripts/create_admin_simple.py
```

**Default Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

⚠️ **Important:** Production mein ye script use mat karein! Password change karna zaroori hai.

### Method 3: Direct Database (Advanced)

Agar aap directly database mein entry karna chahte hain, to SQL query use karein (not recommended).

## Complete Flow

### Step 1: Database Setup

Pehle database create karein (agar nahi hai):

```bash
cd backend
python create_db.py
```

### Step 2: Create Super Admin

```bash
python scripts/init_superadmin.py
```

### Step 3: Login to Frontend

1. Frontend open karein: `http://localhost:3000`
2. Login page par jayein
3. Super admin credentials se login karein
4. Dashboard mein super admin features dikhenge

## Super Admin Features

Super admin ko yeh features milte hain:

1. **Global Dashboard** - Sabhi clients ka overview
2. **Client Management** - Naye clients create/edit/delete kar sakte hain
3. **User Management** - Kisi bhi client ke users manage kar sakte hain
4. **All Documents** - Sabhi clients ke documents dekh sakte hain
5. **Platform Statistics** - Overall platform stats

## Super Admin vs Client Admin

| Feature | Super Admin | Client Admin |
|---------|------------|--------------|
| Access | All clients | Only own client |
| Create Clients | ✅ Yes | ❌ No |
| Manage Users | All clients | Own client only |
| View Documents | All clients | Own client only |
| Dashboard | Global stats | Client-specific stats |

## Troubleshooting

### Problem: "User already exists"

**Solution:** 
- Agar user already hai, to script error dega
- Naya email use karein ya existing user se login karein

### Problem: "Password too short"

**Solution:**
- Password minimum 8 characters hona chahiye
- Strong password use karein

### Problem: "Database connection error"

**Solution:**
1. `.env` file check karein - `DATABASE_URL` correct hai?
2. Database running hai? (PostgreSQL)
3. Docker use kar rahe hain? `docker-compose up -d postgres`

### Problem: "Module not found"

**Solution:**
```bash
pip install -r requirements.txt
```

## Security Best Practices

1. ✅ **Strong Password** - Minimum 8 characters, mix of letters, numbers, symbols
2. ✅ **Change Default Password** - Agar simple script use kiya, to password change karein
3. ✅ **Email Verification** - Production mein email verification add karein
4. ✅ **2FA** - Future mein two-factor authentication add karein
5. ✅ **Limit Super Admins** - Sirf zaroori logon ko super admin banaein

## API Endpoints (Super Admin Only)

Super admin ke liye yeh endpoints available hain:

- `GET /api/admin/superadmin/dashboard` - Global dashboard stats
- `GET /api/admin/superadmin/clients` - All clients list with stats
- `POST /api/clients` - Create new client
- `GET /api/users` - List all users (all clients)
- `POST /api/users` - Create user (any client)

## Frontend Routes (Super Admin)

- `/dashboard` - Super admin dashboard
- `/clients` - Client management
- `/users` - User management (all clients)
- `/documents` - All documents view

## Next Steps After Creating Super Admin

1. ✅ Super admin se login karein
2. ✅ First client create karein
3. ✅ Client admin user create karein (script: `create_client_admin.py`)
4. ✅ Client admin se login karke test karein
5. ✅ Documents upload karein
6. ✅ Q&A test karein

## Related Scripts

- `scripts/init_superadmin.py` - Create super admin (interactive)
- `scripts/create_admin_simple.py` - Create super admin (quick, default credentials)
- `scripts/create_client_admin.py` - Create client admin user

## Notes

- Super admin ka `client_id` **NULL** hota hai (kisi specific client se associated nahi)
- Super admin **sabhi clients** ko access kar sakta hai
- Frontend mein super admin creation form **intentionally nahi hai** (security reasons)
- Production mein super admin creation **manual process** hi rahega

