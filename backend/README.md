# Smoking Cessation Platform - Backend

MongoDB-based backend service with MVC architecture, Cloudinary integration, and JWT authentication.

## 🏗️ Architecture

```
backend/
├── config/              # Configuration files
│   ├── database.js      # MongoDB connection
│   └── cloudinary.js    # Cloudinary setup
├── models/              # Mongoose models
│   ├── User.js
│   ├── Report.js
│   ├── Contact.js
│   └── Quote.js
├── controllers/         # Business logic
│   ├── authController.js
│   ├── reportController.js
│   ├── contactController.js
│   └── quoteController.js
├── routes/              # API routes
│   ├── authRoutes.js
│   ├── reportRoutes.js
│   ├── contactRoutes.js
│   └── quoteRoutes.js
├── middleware/          # Custom middleware
│   ├── auth.js          # Authentication
│   └── error.js         # Error handling
├── utils/               # Utilities
│   └── seeder.js        # Database seeder
├── .env                 # Environment variables
├── server.js            # Entry point
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Edit `backend/.env`:

```env
MONGODB_URI=mongodb+srv://seema:pass@123@cluster0.a5kri0u.mongodb.net/smoking-cessation?retryWrites=true&w=majority&appName=Cluster0
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Seed Database (Optional)

```bash
npm run seed
```

This creates:

- Admin user: `admin@smokingcessation.com` / `admin123`
- Test user: `user@test.com` / `test123`
- 10 default motivational quotes

### 4. Start Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

Server runs on: `http://localhost:5000`

## 📡 API Endpoints

### Authentication

```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login user
GET    /api/auth/me                Get current user (Protected)
PUT    /api/auth/updateprofile     Update profile (Protected)
PUT    /api/auth/updatepassword    Update password (Protected)
```

### Reports

```
POST   /api/reports/generate       Generate cessation report (Protected)
GET    /api/reports/user           Get user's reports (Protected)
GET    /api/reports/:id            Get single report (Protected)
DELETE /api/reports/:id            Delete report (Protected)
GET    /api/reports/admin/all      Get all reports (Admin)
GET    /api/reports/stats/generation  Get generation stats (Admin)
```

### Contacts

```
POST   /api/contacts               Submit contact form (Public)
GET    /api/contacts               Get all contacts (Admin)
GET    /api/contacts/:id           Get single contact (Admin)
PUT    /api/contacts/:id/status    Update contact status (Admin)
DELETE /api/contacts/:id           Delete contact (Admin)
```

### Quotes

```
GET    /api/quotes/daily           Get daily quote (Public)
GET    /api/quotes                 Get all quotes (Admin)
POST   /api/quotes                 Create quote (Admin)
GET    /api/quotes/:id             Get single quote (Public)
PUT    /api/quotes/:id             Update quote (Admin)
DELETE /api/quotes/:id             Delete quote (Admin)
```

### System

```
GET    /api/health                 Health check
GET    /api/admin/stats            Admin statistics
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Request Headers

```
Authorization: Bearer <your_jwt_token>
```

### Login Response

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "testuser",
    "email": "user@test.com",
    "role": "user"
  }
}
```

## 📝 Example API Usage

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "password123",
    "age": 30,
    "gender": "Male",
    "location": "Mumbai"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Generate Report (Protected)

```bash
curl -X POST http://localhost:5000/api/reports/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "age": 30,
    "gender": "Male",
    "location": "Mumbai",
    "cigarettes_per_day": 10,
    "years_smoking": 5,
    "previous_attempts": 2,
    "craving_level": 7,
    "stress_level": 6,
    "physical_activity": 4,
    "support_system": 5,
    "nicotine_dependence": 6,
    "reason_for_starting": "Social Influence"
  }'
```

### Submit Contact Form

```bash
curl -X POST http://localhost:5000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "subject": "Need Help",
    "message": "I want to quit smoking but need guidance."
  }'
```

### Get Daily Quote

```bash
curl http://localhost:5000/api/quotes/daily
```

## 🗄️ MongoDB Models

### User Model

- username (String, unique)
- email (String, unique)
- password (String, hashed)
- role (String: 'user' | 'admin')
- profile (age, gender, location)
- timestamps

### Report Model

- userId (Reference to User)
- userData (all form inputs)
- prediction (quit_probability, generated_by, fallback_reason)
- report (text, pdfUrl, cloudinaryPublicId)
- status ('active' | 'archived')
- timestamps

### Contact Model

- name, email, subject, message
- status ('unread' | 'read' | 'replied')
- adminNotes
- timestamps

### Quote Model

- quote_text (String)
- author (String)
- category ('motivation' | 'health' | 'success' | 'general')
- isActive (Boolean)
- createdBy (Reference to User)
- timestamps

## ☁️ Cloudinary Integration

The backend uses Cloudinary to store PDF reports:

1. Report is generated as buffer
2. Uploaded to Cloudinary folder: `smoking_reports/`
3. Secure URL stored in MongoDB
4. Automatic deletion when report is deleted

### Configuration

Set these in `.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ Protected routes with middleware
- ✅ Role-based access control (User/Admin)
- ✅ HTTP-only cookies
- ✅ CORS configuration
- ✅ Input validation with Mongoose
- ✅ Error handling middleware

## 🧪 Testing

### Health Check

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2026-03-12T15:30:00.000Z",
  "database": "MongoDB",
  "storage": "Cloudinary"
}
```

## 📊 Admin Statistics

```bash
curl http://localhost:5000/api/admin/stats
```

Returns:

- Total reports
- Total contacts
- Total users
- Total quotes

## 🐛 Error Handling

All errors return consistent format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP Status Codes:

- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

## 📦 Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **cloudinary**: File storage
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variables
- **cookie-parser**: Parse cookies
- **morgan**: HTTP request logger

## 🔄 Development Workflow

1. Start MongoDB (Atlas or local)
2. Configure `.env` file
3. Run seeder: `npm run seed`
4. Start dev server: `npm run dev`
5. Test endpoints with Postman/curl
6. Check logs for errors

## 🚀 Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use strong JWT_SECRET
3. Enable HTTPS
4. Configure Firebase security rules
5. Set up proper CORS origins
6. Enable rate limiting
7. Set up monitoring and logging

## 📚 Additional Resources

- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Cloudinary Docs: https://cloudinary.com/documentation
- Express Best Practices: https://expressjs.com/en/advanced/best-practice-security.html

## ✅ Features

- ✅ Complete MVC architecture
- ✅ MongoDB with Mongoose ODM
- ✅ JWT authentication & authorization
- ✅ Cloudinary document storage
- ✅ ML prediction integration (with fallback)
- ✅ Daily motivational quotes
- ✅ Contact form management
- ✅ Admin dashboard support
- ✅ Error handling & validation
- ✅ Security best practices
- ✅ RESTful API design

---

**Status**: ✅ Production Ready
**Database**: MongoDB Atlas
**Storage**: Cloudinary
**Authentication**: JWT
