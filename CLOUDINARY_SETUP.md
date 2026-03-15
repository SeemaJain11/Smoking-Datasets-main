# 🌥️ Cloudinary Setup Guide

## Why Cloudinary?
Cloudinary provides free cloud storage for your generated PDF reports with:
- 25GB storage (free tier)
- 25GB monthly bandwidth
- Automatic CDN delivery
- No credit card required for free tier

## Quick Setup (5 minutes)

### Step 1: Create Account
1. Go to [https://cloudinary.com/users/register/free](https://cloudinary.com/users/register/free)
2. Sign up with your email (or use Google/GitHub)
3. Verify your email

### Step 2: Get Your Credentials
1. After logging in, you'll see your Dashboard
2. Look for the "Account Details" section
3. You'll see:
   - **Cloud Name** (e.g., `dxxxxxx`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (click "Reveal" to see it)

### Step 3: Configure Your Application
1. Open the `.env` file in your project root
2. Replace the placeholder values:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_from_dashboard
CLOUDINARY_API_KEY=your_api_key_from_dashboard
CLOUDINARY_API_SECRET=your_api_secret_from_dashboard
ADMIN_KEY=admin123
```

### Step 4: Restart Backend
```bash
# Stop the current backend (Ctrl+C)
# Then start it again:
python api_server_enhanced.py
```

## Testing Cloudinary Integration

1. Generate a report from the home page
2. The report should automatically upload to Cloudinary
3. You'll receive a Cloudinary URL that looks like:
   ```
   https://res.cloudinary.com/your-cloud-name/raw/upload/v1234567890/smoking_reports/report_user123_20240312.pdf
   ```
4. Check your Cloudinary dashboard to see the uploaded file under `smoking_reports/` folder

## Troubleshooting

### "Cloudinary upload failed" error:
1. Double-check your credentials in `.env`
2. Make sure there are no extra spaces
3. Verify your Cloudinary account is active
4. Check you haven't exceeded free tier limits

### Using Without Cloudinary (Fallback Mode):
If you don't want to use Cloudinary right now:
- The app will work in fallback mode
- Reports will be saved locally in the `data/` folder
- Reports won't be accessible from cloud URLs
- You can still download reports as text files

The application is designed to work with or without Cloudinary!

## Benefits of Using Cloudinary

✅ **Permanent Storage** - Reports never expire  
✅ **Fast CDN Delivery** - Quick downloads worldwide  
✅ **Automatic Backups** - No risk of data loss  
✅ **Professional URLs** - Share reports easily  
✅ **Free Tier** - More than enough for testing  
✅ **Scalable** - Upgrade as you grow  

## Free Tier Limits
- Storage: 25 GB
- Bandwidth: 25 GB/month
- Transformations: 25 credits/month
- Support: Community

For this application, you can store **~25,000 reports** in the free tier!

---

**Pro Tip:** Enable "Auto backup" in Cloudinary settings for extra safety!
