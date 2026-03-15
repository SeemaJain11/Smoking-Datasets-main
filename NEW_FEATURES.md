# 🚭 Smoking Cessation Platform - New Features

## ✨ New Features Added

### 1. **Contact Us Page** 📧

- User-friendly contact form with fields: Name, Email, Subject, and Message
- Automatic storage in Firebase Realtime Database
- Beautiful gradient UI with validation
- Success/error notifications

**Access:** Navigate to `/contact` or click "Contact" in the navigation bar

### 2. **Admin Panel** 🛡️

- Secure dashboard with authentication (default key: `admin123`)
- **Dashboard Tab:** View statistics (total reports, contacts, users)
- **Reports Tab:** View all user reports, download PDFs, delete reports
- **Contacts Tab:** View all contact form submissions
- Clean, professional interface with real-time data

**Access:** Navigate to `/admin`

### 3. **Report Generation with Cloud Storage** ☁️

- Automatic report generation with ML predictions
- PDF conversion using ReportLab
- Upload to Cloudinary for permanent storage
- Reports saved to Firebase database with metadata
- Download option with Cloudinary URL

### 4. **Report History Page** 📊

- Personal dashboard for logged-in users
- View all previously generated reports
- Display report metadata: date, success probability, user stats
- Preview and download options
- Beautiful card-based UI

**Access:** Navigate to `/reports` (requires login)

### 5. **Enhanced Home Page** 🏠

- Improved form UI with labels and better styling
- Real-time report preview after generation
- Display success probability badge
- Direct links to report history
- Option to download PDF or view in browser

## 🚀 Setup Instructions

### Prerequisites

- Python 3.7+
- Node.js 14+
- Cloudinary account (free tier works)

### Backend Setup

1. **Install Python dependencies:**

```bash
pip install cloudinary reportlab pillow firebase-admin flask flask-cors
```

2. **Configure Cloudinary:**
   - Sign up at [Cloudinary](https://cloudinary.com/)
   - Get your credentials from the dashboard
   - Create a `.env` file in the project root:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_KEY=your_secure_admin_key
```

3. **Start the enhanced API server:**

```bash
python api_server_enhanced.py
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. **Install dependencies (if not already done):**

```bash
cd WebForSmokingPrevention
npm install
```

2. **Start the development server:**

```bash
npm run dev
```

The app will run on `http://localhost:5173`

## 📁 Project Structure

```
Smoking-Datasets-main/
├── api_server_enhanced.py      # Enhanced Flask API with all features
├── api_server.py               # Original API (backup)
├── .env.example                # Environment variables template
├── data/                       # Fallback storage (created automatically)
│   ├── contacts.json
│   └── reports.json
├── models/
│   └── smoking_model.pkl       # ML model
└── WebForSmokingPrevention/
    └── src/
        ├── components/
        │   ├── Home.jsx            # Enhanced report generator
        │   ├── ContactUs.jsx       # Contact form
        │   ├── ReportHistory.jsx   # User report history
        │   ├── AdminPanel.jsx      # Admin dashboard
        │   ├── Navbar.jsx          # Updated navigation
        │   ├── LoginForm.jsx
        │   ├── Registration.jsx
        │   └── Footer.jsx
        ├── contexts/
        │   └── FirebaseContext.jsx # Firebase integration
        ├── App.jsx                 # Updated with new routes
        └── main.jsx
```

## 🔧 API Endpoints

### Public Endpoints

- `POST /api/predict` - Generate smoking cessation report
- `POST /api/contact` - Submit contact form
- `GET /api/reports/user/:userId` - Get user's reports
- `GET /api/health` - Health check

### Admin Endpoints (require X-Admin-Key header)

- `GET /api/contacts` - Get all contact submissions
- `GET /api/reports` - Get all reports
- `DELETE /api/reports/:id` - Delete a report
- `GET /api/admin/stats` - Get dashboard statistics

## 🎨 Features Breakdown

### Contact Us Form

- **Frontend:** `ContactUs.jsx`
- **Backend:** `/api/contact` endpoint
- **Storage:** Firebase Realtime Database (`contacts/`)
- **Fields:** Name, Email, Subject, Message
- **Validation:** Required fields, email format

### Report Generation

- **Frontend:** `Home.jsx` with enhanced UI
- **Backend:** `/api/predict` endpoint
- **ML Model:** RandomForest for quit probability
- **PDF Generation:** ReportLab library
- **Cloud Storage:** Cloudinary
- **Database:** Firebase (`reports/`)

### Report History

- **Frontend:** `ReportHistory.jsx`
- **Backend:** `/api/reports/user/:userId`
- **Features:**
  - Grid layout with report cards
  - Success probability badges
  - Download from Cloudinary
  - Preview option

### Admin Panel

- **Frontend:** `AdminPanel.jsx`
- **Authentication:** Admin key (configurable)
- **Tabs:**
  - Dashboard: Statistics overview
  - Reports: Manage all reports
  - Contacts: View submissions
- **Actions:** View, download, delete reports

## 🔐 Security Notes

1. **Admin Key:** Change the default `admin123` in production
2. **Firebase Rules:** Configure proper security rules
3. **Cloudinary:** Use signed URLs for sensitive content
4. **CORS:** Configure for specific origins in production

## 🌟 Usage Guide

### For Users:

1. Visit the home page
2. Fill out the smoking cessation form
3. Click "Generate Personalized Report"
4. View your success probability and recommendations
5. Download the PDF report
6. (If logged in) Access "My Reports" to see history
7. Use "Contact" page for support or questions

### For Administrators:

1. Navigate to `/admin`
2. Enter admin key (default: `admin123`)
3. View dashboard statistics
4. Manage reports (view, download, delete)
5. Review contact form submissions
6. Monitor user activity

## 🐛 Troubleshooting

### Cloudinary upload fails:

- Check your credentials in `.env`
- Verify your Cloudinary plan limits
- Check internet connection

### Firebase errors:

- Ensure Firebase config is correct in `FirebaseContext.jsx`
- Check database rules allow read/write
- Verify Firebase project is active

### PDF generation fails:

- Ensure ReportLab is installed: `pip install reportlab`
- Check write permissions in project directory

### Admin panel not accessible:

- Verify admin key matches `.env` file
- Check browser console for errors
- Ensure backend server is running

## 📝 Environment Variables

Create a `.env` file with:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_KEY=your_secure_key
```

## 🔄 Data Flow

1. **Report Generation:**
   - User fills form → Frontend sends to `/api/predict`
   - Backend runs ML model → Generates text report
   - Converts to PDF → Uploads to Cloudinary
   - Saves metadata to Firebase → Returns URL to frontend

2. **Contact Form:**
   - User submits form → Frontend sends to `/api/contact`
   - Backend saves to Firebase → Returns confirmation

3. **Admin Access:**
   - Admin logs in with key → Backend verifies
   - Fetches data from Firebase → Displays in dashboard

## 🎯 Next Steps (Optional Enhancements)

- [ ] Email notifications for contact forms
- [ ] User authentication for report access
- [ ] Advanced analytics dashboard
- [ ] Export reports in multiple formats
- [ ] Real-time notifications
- [ ] Multi-language support

## 📞 Support

For issues or questions:

- Use the Contact Us form in the application
- Email: support@smokingcessation.com
- Phone: 1-800-QUIT-NOW

---

**Made with ❤️ for helping people quit smoking**
