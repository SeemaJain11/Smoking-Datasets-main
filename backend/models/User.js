const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please provide a username'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    profile: {
        // ── Demographics ──────────────────────────────────────────────
        age: Number,
        dateOfBirth: Date,
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other', 'Prefer not to say']
        },
        phone: String,
        location: String,
        city: String,
        state: String,
        country: String,
        occupation: String,

        // ── Smoking background ────────────────────────────────────────
        smokingHistory: {
            startedSmokingAge: Number,
            yearsSmoked: Number,
            cigarettesPerDay: Number,
            tobaccoType: {
                type: String,
                enum: ['Cigarettes', 'Bidis', 'Hookah', 'Chewing Tobacco', 'E-cigarettes', 'Multiple', 'Other']
            },
            brandPreference: String,
            smokingFrequency: {
                type: String,
                enum: ['Social', 'Occasional', 'Daily', 'Chain smoker']
            },
            triggerFactors: [String],     // e.g. ['stress', 'social', 'boredom']
            previousAttempts: Number,
            longestQuitPeriodDays: Number
        },

        // ── Health vitals ─────────────────────────────────────────────
        health: {
            height: Number,               // cm
            weight: Number,               // kg
            bloodPressure: String,        // e.g. "120/80"
            heartRate: Number,            // bpm
            bmi: Number,
            bloodGroup: {
                type: String,
                enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Unknown']
            },
            chronicConditions: [String],  // e.g. ['Diabetes', 'Hypertension']
            currentMedications: [String],
            allergies: [String],
            lastDoctorVisit: Date
        },

        // ── Mental & lifestyle ────────────────────────────────────────
        lifestyle: {
            stressLevel: { type: Number, min: 1, max: 10 },
            sleepHoursPerNight: Number,
            exerciseFrequency: {
                type: String,
                enum: ['Sedentary', 'Light (1-2/week)', 'Moderate (3-4/week)', 'Active (5+/week)']
            },
            dietQuality: {
                type: String,
                enum: ['Poor', 'Fair', 'Good', 'Excellent']
            },
            alcoholConsumption: {
                type: String,
                enum: ['None', 'Occasional', 'Moderate', 'Heavy']
            },
            supportSystem: { type: Number, min: 1, max: 10 },
            motivationLevel: { type: Number, min: 1, max: 10 }
        },

        // ── Quit journey ──────────────────────────────────────────────
        quitTracking: {
            quitStartDate: Date,
            targetQuitDate: Date,
            cigarettesPerDay: Number,
            costPerCigarette: Number,
            quitMethod: {
                type: String,
                enum: ['Cold Turkey', 'NRT', 'Medication', 'Counselling', 'App-based', 'Combined', 'Other']
            },
            milestones: [{
                date: Date,
                label: String,
                daysSmokeFree: Number
            }],
            relapses: [{
                date: Date,
                reason: String
            }],
            updatedAt: Date
        },

        // ── Preferences ───────────────────────────────────────────────
        preferences: {
            receiveReminders: { type: Boolean, default: true },
            reminderTime: String,          // e.g. "08:00"
            language: { type: String, default: 'en' },
            notificationsEnabled: { type: Boolean, default: true }
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: {
        type: Date
    },
    isActive: {
        type: Boolean,
        default: true
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date
}, {
    timestamps: true
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
    }
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT Token
userSchema.methods.getSignedJwtToken = function() {
    return jwt.sign(
        { id: this._id, role: this.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

// Generate and hash password reset token
userSchema.methods.getResetPasswordToken = function() {
    const resetToken = crypto.randomBytes(20).toString('hex');
    this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    return resetToken;
};

module.exports = mongoose.model('User', userSchema);
