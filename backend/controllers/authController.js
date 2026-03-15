const User = require('../models/User');
const {
    sendConfirmationEmail,
    sendAdminNotification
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
        const toNumberOrUndefined = (value) => {
            if (value === undefined || value === null || value === '') {
                return undefined;
            }
            const parsed = Number(value);
            return Number.isFinite(parsed) ? parsed : undefined;
        };

        const fieldsToUpdate = {
            username: req.body.username,
            email: req.body.email,
            'profile.age': req.body.age,
            'profile.gender': req.body.gender,
            'profile.location': req.body.location,
            'profile.quitTracking.quitStartDate': req.body.quitStartDate,
            'profile.quitTracking.cigarettesPerDay': toNumberOrUndefined(req.body.cigarettesPerDay),
            'profile.quitTracking.costPerCigarette': toNumberOrUndefined(req.body.costPerCigarette)
        };

        const hasQuitTrackingUpdates =
            req.body.quitStartDate !== undefined ||
            req.body.cigarettesPerDay !== undefined ||
            req.body.costPerCigarette !== undefined;

        if (hasQuitTrackingUpdates) {
            fieldsToUpdate['profile.quitTracking.updatedAt'] = new Date();
        }

        // Remove undefined fields
        Object.keys(fieldsToUpdate).forEach(key => 
            fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
        );

        const user = await User.findByIdAndUpdate(
            req.user.id,
            fieldsToUpdate,
            {
                new: true,
                runValidators: true
            }
        );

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
