# Firebase Realtime Database Storage Setup Guide

## Overview

The smoking cessation platform now uses a **storage abstraction layer** with:

- **Primary Storage**: Firebase Realtime Database (cloud-based)
- **Fallback Storage**: Local JSON files (automatic fallback when Firebase is unavailable)

This architecture provides:

- ✅ **Cloud synchronization** across devices and servers
- ✅ **Automatic fallback** to JSON files if Firebase is unavailable
- ✅ **Seamless migration** from JSON to Firebase
- ✅ **No data loss** - existing JSON data works without changes
- ✅ **Zero downtime** - application works regardless of Firebase connectivity

---

## Architecture Components

### 1. Storage Manager (`storage_manager.py`)

The storage manager provides three classes:

#### **StorageInterface** (Abstract Base Class)

Defines the interface for all storage implementations.

#### **FirebaseStorage**

- Connects to Firebase Realtime Database using Firebase Admin SDK
- Requires service account credentials
- Primary storage when available

#### **JSONStorage**

- Stores data in local JSON files (`data/contacts.json`, `data/reports.json`, `data/quotes.json`)
- Always available as fallback
- Compatible with existing data files

#### **StorageManager**

- Unified interface that manages both Firebase and JSON storage
- Automatically selects primary storage (Firebase if available, otherwise JSON)
- Handles failover transparently

---

## Current Status

🟡 **Currently using JSON storage** (Firebase credentials not configured)

To enable Firebase Realtime Database:

1. Download Firebase service account credentials
2. Place credentials file in project root
3. Restart server

---

## How to Get Firebase Service Account Credentials

### Step 1: Access Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **"snoke-prevention"**

### Step 2: Generate Service Account Key

1. Click **Project Settings** (gear icon in sidebar)
2. Navigate to **"Service accounts"** tab
3. Click **"Generate new private key"** button
4. Confirm by clicking **"Generate key"**
5. A JSON file will be downloaded (e.g., `snoke-prevention-firebase-adminsdk-xxxxx.json`)

### Step 3: Configure Service Account

1. **Rename the downloaded file** to: `firebase-service-account.json`
2. **Place it in the project root directory**:
   ```
   Smoking-Datasets-main/
   ├── firebase-service-account.json  ← Place here
   ├── api_server_enhanced.py
   ├── storage_manager.py
   └── ...
   ```

### Step 4: Restart the Server

```powershell
python api_server_enhanced.py
```

You should see:

```
✅ Firebase Storage initialized with service account from firebase-service-account.json
📦 Storage Mode: Firebase (primary) → JSON (fallback)
```

---

## Storage Operations

All data operations now go through the storage manager:

### Contacts

```python
# Save contact
contact_id = storage.save_contact(contact_data)

# Get all contacts
contacts = storage.get_contacts()

# Update contact status
storage.update_contact_status(contact_id, 'read')

# Delete contact
storage.delete_contact(contact_id)
```

### Reports

```python
# Save report
report_id = storage.save_report(report_data)

# Get user reports
reports = storage.get_user_reports(user_id)

# Get all reports
all_reports = storage.get_all_reports()

# Delete report
storage.delete_report(report_id)
```

### Quotes

```python
# Save quote
quote_id = storage.save_quote(quote_data)

# Get all quotes
quotes = storage.get_all_quotes()

# Update quote
storage.update_quote(quote_id, quote_data)

# Delete quote
storage.delete_quote(quote_id)
```

---

## API Endpoints

### New Endpoint: Storage Status

```bash
GET /api/storage/status
```

Returns current storage backend information:

```json
{
  "success": true,
  "storage": {
    "firebase_available": true,
    "json_available": true,
    "primary_storage": "firebase",
    "fallback_enabled": true
  }
}
```

### Health Check (Enhanced)

```bash
GET /api/health
```

Returns:

```json
{
  "status": "healthy",
  "model_loaded": true,
  "generation_method": "model",
  "fallback_available": true
}
```

---

## Testing the Setup

### Test 1: Check Storage Status

```powershell
curl http://localhost:5000/api/storage/status
```

**Expected (without Firebase)**:

```json
{
  "success": true,
  "storage": {
    "firebase_available": false,
    "json_available": true,
    "primary_storage": "json",
    "fallback_enabled": false
  }
}
```

**Expected (with Firebase)**:

```json
{
  "success": true,
  "storage": {
    "firebase_available": true,
    "json_available": true,
    "primary_storage": "firebase",
    "fallback_enabled": true
  }
}
```

### Test 2: Create a Contact (Tests Write Operation)

```powershell
curl -X POST http://localhost:5000/api/contact `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Testing Firebase",
    "message": "This is a test message"
  }'
```

**Expected**:

```json
{
  "success": true,
  "message": "Contact form submitted successfully",
  "contact_id": "contact_xxx" or "-NXxxx" (Firebase ID)
}
```

### Test 3: Generate a Report (Tests Complex Write)

Use the frontend or:

```powershell
curl -X POST http://localhost:5000/api/predict `
  -H "Content-Type: application/json" `
  -d '{
    "user_id": "test_user_123",
    "age": 30,
    "gender": "Male",
    "cigarettes_per_day": 10,
    "years_smoking": 5,
    ...
  }'
```

### Test 4: View Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select **"snoke-prevention"** project
3. Navigate to **"Realtime Database"** in sidebar
4. You should see data under:
   - `/contacts/`
   - `/reports/`
   - `/quotes/`

---

## Data Migration

### Automatic Migration from JSON to Firebase

When Firebase becomes available, new data automatically goes to Firebase while keeping existing JSON data accessible.

To manually migrate existing JSON data to Firebase:

1. **Check current data**:

   ```powershell
   Get-Content data/reports.json | ConvertFrom-Json | Measure-Object
   Get-Content data/contacts.json | ConvertFrom-Json | Measure-Object
   Get-Content data/quotes.json | ConvertFrom-Json | Measure-Object
   ```

2. **Migration script** (optional - create `migrate_to_firebase.py`):

   ```python
   from storage_manager import get_storage_manager
   import json

   storage = get_storage_manager()

   # Migrate reports
   with open('data/reports.json', 'r') as f:
       reports = json.load(f)
       for report in reports:
           storage.save_report(report)

   # Migrate contacts
   with open('data/contacts.json', 'r') as f:
       contacts = json.load(f)
       for contact in contacts:
           storage.save_contact(contact)

   # Migrate quotes
   with open('data/quotes.json', 'r') as f:
       quotes = json.load(f)
       for quote in quotes:
           storage.save_quote(quote)

   print("Migration complete!")
   ```

3. **Run migration**:
   ```powershell
   python migrate_to_firebase.py
   ```

---

## Troubleshooting

### Issue: "Firebase not available" message

**Cause**: Service account credentials missing or invalid

**Solution**:

1. Verify `firebase-service-account.json` exists in project root
2. Check file permissions (should be readable)
3. Verify JSON file is valid (not corrupted)
4. Check Firebase console that service account is enabled

### Issue: Permission denied errors in Firebase

**Cause**: Firebase Database Rules may be too restrictive

**Solution**:

1. Go to Firebase Console → Realtime Database → Rules
2. For development, temporarily set:
   ```json
   {
     "rules": {
       ".read": true,
       ".write": true
     }
   }
   ```
3. **⚠️ IMPORTANT**: Before production, implement proper security rules!

### Issue: Data showing in Firebase but not in application

**Cause**: Application may be reading from JSON fallback

**Solution**:

1. Check storage status: `curl http://localhost:5000/api/storage/status`
2. Restart server to reconnect to Firebase
3. Clear browser cache if using frontend

### Issue: Slow performance with Firebase

**Cause**: Network latency or large dataset queries

**Solution**:

1. Firebase is cloud-based, expect slight network latency
2. Consider indexing frequently queried fields in Firebase Console
3. Implement pagination for large datasets
4. Use Firebase local emulator for development

---

## Security Best Practices

### 1. Protect Service Account Key

- ✅ **DO**: Keep `firebase-service-account.json` in project root
- ✅ **DO**: Add to `.gitignore` (already configured)
- ❌ **DON'T**: Commit service account key to Git
- ❌ **DON'T**: Share service account key publicly

### 2. Firebase Database Rules

Current rules are permissive for development. For production:

```json
{
  "rules": {
    "contacts": {
      ".read": "auth != null && auth.token.admin === true",
      ".write": true // Allow public contact submissions
    },
    "reports": {
      "$userId": {
        ".read": "auth != null && (auth.uid === $userId || auth.token.admin === true)",
        ".write": "auth != null && auth.uid === $userId"
      }
    },
    "quotes": {
      ".read": true, // Public read for daily quotes
      ".write": "auth != null && auth.token.admin === true"
    }
  }
}
```

### 3. Environment Variables

Add to `.env` file:

```env
FIREBASE_SERVICE_ACCOUNT_PATH=firebase-service-account.json
FIREBASE_DATABASE_URL=https://snoke-prevention-default-rtdb.firebaseio.com
ADMIN_KEY=your_secure_admin_key_here
```

---

## Performance Monitoring

### Check Storage Performance

The storage manager logs all operations:

- ✅ Successful Firebase operations (silent)
- ⚠️ Firebase failures triggering JSON fallback (logged)
- 📊 Storage mode on startup

### Monitor Firebase Usage

1. Firebase Console → Usage tab
2. Check:
   - **Realtime Database reads/writes** (10GB/month free tier)
   - **Storage** (1GB free tier)
   - **Bandwidth** (10GB/month download free tier)

---

## Comparison: Firebase vs JSON

| Feature                 | Firebase Realtime DB    | JSON Files           |
| ----------------------- | ----------------------- | -------------------- |
| **Real-time sync**      | ✅ Yes                  | ❌ No                |
| **Multi-device access** | ✅ Yes                  | ❌ No (local only)   |
| **Scalability**         | ✅ High                 | ⚠️ Limited by disk   |
| **Backup**              | ✅ Automatic            | ⚠️ Manual            |
| **Performance**         | ⚠️ Network latency      | ✅ Very fast (local) |
| **Availability**        | ⚠️ Internet required    | ✅ Always available  |
| **Cost**                | ⚠️ Free tier then paid  | ✅ Free              |
| **Setup complexity**    | ⚠️ Requires credentials | ✅ Zero config       |

---

## Next Steps

1. ✅ **Complete Setup**: Download and configure Firebase service account key
2. ✅ **Test Connection**: Use `/api/storage/status` endpoint
3. ✅ **Verify Operations**: Create test contact and report
4. ✅ **View Data**: Check Firebase Console for synced data
5. 📚 **Optional**: Migrate existing JSON data to Firebase
6. 🔒 **Production**: Configure Firebase security rules
7. 📊 **Monitor**: Watch Firebase usage and performance

---

## Support

For issues or questions:

1. Check this documentation first
2. Review server logs for error messages
3. Test storage status endpoint: `/api/storage/status`
4. Verify Firebase Console for connectivity issues
5. Check [Firebase Documentation](https://firebase.google.com/docs/database)

---

**Status**: ✅ Storage abstraction layer implemented and tested
**Next**: Configure Firebase service account credentials to enable cloud storage
