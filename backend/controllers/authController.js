const crypto = require('crypto');
const User = require('../models/User');
const {
    sendConfirmationEmail,
    sendAdminNotification,
    sendPasswordResetEmail,
    sendWelcomeEmail
} = require('../services/emailService');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { username, email, password, age, gender, location } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: 'User already exists with this email or username'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password,
            profile: {
                age,
                gender,
                location
            }
        });

        const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
        const emailJobs = [
            sendWelcomeEmail(email, username),
            sendConfirmationEmail(email, username)
        ];

        if (adminEmail) {
            emailJobs.push(
                sendAdminNotification(adminEmail, {
                    type: 'user_registration',
                    username,
                    email,
                    age: age || '',
                    gender: gender || '',
                    location: location || '',
                    registeredAt: new Date().toISOString()
                })
            );
        }

        const emailResults = await Promise.allSettled(emailJobs);
        emailResults
            .filter((result) => result.status === 'rejected')
            .forEach((result) => {
                console.error('Registration email warning:', result.reason?.message || result.reason);
            });

        // Create token and send response
        sendTokenResponse(user, 201, res);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, username, password } = req.body;
        const loginIdentifier = (email || username || '').trim();

        // Validate email & password
        if (!loginIdentifier || !password) {
            return res.status(400).json({
                success: false,
                error: 'Please provide email/username and password'
            });
        }

        // Check for user
        const user = await User.findOne({
            $or: [
                { email: loginIdentifier.toLowerCase() },
                { username: loginIdentifier }
            ]
        }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        // n() — parse numeric, returns undefined for empty/invalid so field is excluded from $set
        const n = (v) => {
            if (v === undefined || v === null || v === '') return undefined;
            const p = Number(v);
            return Number.isFinite(p) ? p : undefined;
        };
        // s() — strip empty strings so enum fields are excluded rather than saved as ''
        const s = (v) => (v === undefined || v === null || v === '') ? undefined : v;
        const b = req.body;

        const fieldsToUpdate = {
            username: s(b.username),
            email: s(b.email),
            // Demographics
            'profile.age': n(b.age),
            'profile.dateOfBirth': s(b.dateOfBirth),
            'profile.gender': s(b.gender),
            'profile.phone': s(b.phone),
            'profile.location': s(b.location),
            'profile.city': s(b.city),
            'profile.state': s(b.state),
            'profile.country': s(b.country),
            'profile.occupation': s(b.occupation),
            // Smoking history
            'profile.smokingHistory.startedSmokingAge': n(b.startedSmokingAge),
            'profile.smokingHistory.yearsSmoked': n(b.yearsSmoked),
            'profile.smokingHistory.cigarettesPerDay': n(b.smokingCigarettesPerDay),
            'profile.smokingHistory.tobaccoType': s(b.tobaccoType),
            'profile.smokingHistory.brandPreference': s(b.brandPreference),
            'profile.smokingHistory.smokingFrequency': s(b.smokingFrequency),
            'profile.smokingHistory.triggerFactors': b.triggerFactors,
            'profile.smokingHistory.previousAttempts': n(b.previousAttempts),
            'profile.smokingHistory.longestQuitPeriodDays': n(b.longestQuitPeriodDays),
            // Health vitals
            'profile.health.height': n(b.height),
            'profile.health.weight': n(b.weight),
            'profile.health.bloodPressure': s(b.bloodPressure),
            'profile.health.heartRate': n(b.heartRate),
            'profile.health.bloodGroup': s(b.bloodGroup),
            'profile.health.chronicConditions': b.chronicConditions,
            'profile.health.currentMedications': b.currentMedications,
            'profile.health.allergies': b.allergies,
            'profile.health.lastDoctorVisit': s(b.lastDoctorVisit),
            // Lifestyle
            'profile.lifestyle.stressLevel': n(b.stressLevel),
            'profile.lifestyle.sleepHoursPerNight': n(b.sleepHoursPerNight),
            'profile.lifestyle.exerciseFrequency': s(b.exerciseFrequency),
            'profile.lifestyle.dietQuality': s(b.dietQuality),
            'profile.lifestyle.alcoholConsumption': s(b.alcoholConsumption),
            'profile.lifestyle.supportSystem': n(b.supportSystem),
            'profile.lifestyle.motivationLevel': n(b.motivationLevel),
            // Quit tracking
            'profile.quitTracking.quitStartDate': s(b.quitStartDate),
            'profile.quitTracking.targetQuitDate': s(b.targetQuitDate),
            'profile.quitTracking.cigarettesPerDay': n(b.cigarettesPerDay),
            'profile.quitTracking.costPerCigarette': n(b.costPerCigarette),
            'profile.quitTracking.quitMethod': s(b.quitMethod),
            // Preferences
            'profile.preferences.receiveReminders': b.receiveReminders,
            'profile.preferences.reminderTime': s(b.reminderTime),
            'profile.preferences.language': s(b.language),
            'profile.preferences.notificationsEnabled': b.notificationsEnabled
        };

        if (b.quitStartDate !== undefined || b.cigarettesPerDay !== undefined || b.costPerCigarette !== undefined) {
            fieldsToUpdate['profile.quitTracking.updatedAt'] = new Date();
        }

        // Auto-calculate BMI if height & weight provided
        if (b.height && b.weight) {
            const hm = Number(b.height) / 100;
            if (hm > 0) {
                fieldsToUpdate['profile.health.bmi'] = Math.round((Number(b.weight) / (hm * hm)) * 10) / 10;
            }
        }

        Object.keys(fieldsToUpdate).forEach(key =>
            fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
        );

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: fieldsToUpdate },
            { new: true, runValidators: true }
        );

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+password');

        // Check current password
        if (!(await user.matchPassword(req.body.currentPassword))) {
            return res.status(401).json({
                success: false,
                error: 'Password is incorrect'
            });
        }

        user.password = req.body.newPassword;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'No account found with that email address'
            });
        }

        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
        const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

        try {
            await sendPasswordResetEmail(user.email, user.username, resetUrl);
            res.status(200).json({
                success: true,
                message: 'Password reset email sent'
            });
        } catch (emailError) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({
                success: false,
                error: 'Email could not be sent. Please try again later.'
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:token
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired password reset token'
            });
        }

        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();

    const cookieExpireDays = parseInt(process.env.JWT_COOKIE_EXPIRE, 10) || 30;
    const options = {
        expires: new Date(
            Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000
        ),
        httpOnly: true
    };

    if (process.env.NODE_ENV === 'production') {
        options.secure = true;
    }

    res.status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                profile: user.profile
            }
        });
};
