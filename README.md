# SmokeFree AI - Smoking Cessation Platform

AI-powered smoking cessation platform that provides personalized recommendations and quit success predictions.

## 🌟 Features

### Core Features

- **AI-Powered Predictions**: Machine learning model predicts quit success probability
- **Personalized Recommendations**: Custom strategies based on individual smoking profile
- **Comprehensive Reports**: Detailed PDF and text reports
- **Report History**: View and download all previous assessments
- **Contact System**: Easy communication with support team
- **Admin Panel**: Comprehensive dashboard for managing platform

### Technical Features

- **Cloudinary Integration**: All reports automatically uploaded to cloud storage
- **SQLite Database**: Store report history and contact messages
- **REST API**: Flask backend with comprehensive API endpoints
- **Modern UI**: React frontend with Tailwind CSS
- **Responsive Design**: Works on all devices (mobile, tablet, desktop)

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn
- Cloudinary account (free tier available)

## 🚀 Installation

### Backend Setup

1. **Clone the repository**

```bash
cd Smoking-Datasets-main
```

2. **Create virtual environment**

```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # macOS/Linux
```

3. **Install dependencies**

```bash
pip install flask flask-cors reportlab cloudinary python-dotenv scikit-learn pandas numpy joblib imbalanced-learn
```

4. **Configure Cloudinary**
   - Sign up at [cloudinary.com](https://cloudinary.com)
   - Get your Cloud Name, API Key, and API Secret
   - Edit `.env` file:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

5. **Run the backend server**

```bash
python api_server.py
```

Server will start at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**

```bash
cd WebForSmokingPrevention
```

2. **Install dependencies**

```bash
npm install
```

3. **Start development server**

```bash
npm run dev
```

Frontend will start at `http://localhost:5173`

## 📁 Project Structure

```
Smoking-Datasets-main/
├── api_server.py              # Flask backend API
├── .env                       # Environment variables
├── reports.db                 # SQLite database (auto-created)
├── jupyter_code/
│   └── smoking1.py           # ML model and advisor
├── WebForSmokingPrevention/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.jsx          # Main assessment form
│   │   │   ├── Dashboard.jsx     # Results display
│   │   │   ├── About.jsx         # About page
│   │   │   ├── Contact.jsx       # Contact form
│   │   │   ├── ReportHistory.jsx # Report history
│   │   │   ├── AdminPanel.jsx    # Admin dashboard
│   │   │   ├── Navbar.jsx        # Navigation
│   │   │   └── Footer.jsx        # Footer
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
```

## 🔌 API Endpoints

### Public Endpoints

#### POST /api/predict

Generate smoking cessation report

```json
{
  "gender": "Male",
  "age": 25,
  "years_smoking": 5,
  "cigarettes_per_day": 10,
  "previous_attempts": 2,
  "craving_level": 3,
  "stress_level": 3,
  "physical_activity": 3,
  "support_system": 2,
  "nicotine_dependence": 5,
  "reason_for_starting": "Curiosity",
  "user_email": "user@example.com",
  "user_name": "John Doe"
}
```

#### POST /api/contact

Submit contact form

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question",
  "message": "Your message here"
}
```

#### GET /api/reports/history?email=user@example.com

Get report history (optionally filtered by email)

#### GET /api/reports/:id

Get single report by ID

### Admin Endpoints

#### GET /api/admin/stats

Get platform statistics

#### GET /api/admin/contacts

Get all contact messages

#### PUT /api/admin/contacts/:id

Update contact status

## 🎨 Pages

### 1. Home Page (`/`)

- Beautiful assessment form
- Step-by-step sections
- Interactive sliders
- Real-time validation

### 2. Dashboard (`/dashboard`)

- Circular success rate visualization
- Color-coded indicators
- Top recommendations
- Download options (PDF & Text)

### 3. About Page (`/about`)

- Mission statement
- Features showcase
- How it works
- Statistics

### 4. Contact Page (`/contact`)

- Contact form
- Contact information
- Emergency support info
- FAQ link

### 5. Report History (`/reports`)

- View all previous reports
- Filter by email
- Download reports
- Success rate tracking

### 6. Admin Panel (`/admin`)

- Platform statistics
- Report management
- Contact message management
- User analytics

## 🗄️ Database Schema

### Reports Table

```sql
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT,
  user_name TEXT,
  report_data TEXT,
  success_probability REAL,
  pdf_url TEXT,
  cloudinary_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Contacts Table

```sql
CREATE TABLE contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT,
  subject TEXT,
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'unread'
)
```

## 🎨 Tech Stack

### Frontend

- **React** - UI framework
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

### Backend

- **Flask** - Web framework
- **Flask-CORS** - CORS handling
- **Cloudinary** - Cloud storage
- **SQLite** - Database
- **ReportLab** - PDF generation
- **Scikit-learn** - ML models

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Database
DATABASE_URL=sqlite:///reports.db
```

## 🚀 Deployment

### Backend Deployment (Heroku/Railway)

1. Add `requirements.txt`:

```bash
pip freeze > requirements.txt
```

2. Add `Procfile`:

```
web: gunicorn api_server:app
```

3. Deploy to platform of choice

### Frontend Deployment (Vercel/Netlify)

1. Build production version:

```bash
npm run build
```

2. Deploy `dist` folder

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributors

- Your Name - Initial work

## 📞 Support

For support, email support@smokefreeai.com or visit our contact page.

## 🙏 Acknowledgments

- National Quit Line: 1-800-QUIT-NOW (1-800-784-8669)
- Smoking cessation research community
- Open source contributors
