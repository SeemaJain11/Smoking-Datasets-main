const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const connectDatabase = require('./config/database');
const { errorHandler, notFound } = require('./middleware/error');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to database
connectDatabase();

// Route files
const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const contactRoutes = require('./routes/contactRoutes');
const quoteRoutes = require('./routes/quoteRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

if (allowedOrigins.length === 0) {
    allowedOrigins.push(
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174'
    );
}

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Enable CORS
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
}));

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/quotes', quoteRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'MongoDB',
        storage: 'Cloudinary'
    });
});

// Admin stats endpoint
app.get('/api/admin/stats', async (req, res) => {
    try {
        const Report = require('./models/Report');
        const Contact = require('./models/Contact');
        const User = require('./models/User');
        const Quote = require('./models/Quote');

        const [totalReports, totalContacts, totalUsers, totalQuotes] = await Promise.all([
            Report.countDocuments(),
            Contact.countDocuments(),
            User.countDocuments(),
            Quote.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            stats: {
                total_reports: totalReports,
                total_contacts: totalContacts,
                total_users: totalUsers,
                total_quotes: totalQuotes
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Error handler (must be last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`🌐 API: http://localhost:${PORT}/api`);
    console.log('='.repeat(50));
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`❌ Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});

module.exports = app;
