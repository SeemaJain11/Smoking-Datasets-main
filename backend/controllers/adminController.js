const User = require('../models/User');
const Report = require('../models/Report');
const Contact = require('../models/Contact');
const Quote = require('../models/Quote');
const { sendBroadcastEmail } = require('../services/emailService');

// ─── helpers ────────────────────────────────────────────────────────────────

function startOfDay(d) {
    const dt = new Date(d);
    dt.setHours(0, 0, 0, 0);
    return dt;
}

function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(0, 0, 0, 0);
    return d;
}

// Build a map of { 'YYYY-MM-DD': count } for the last `days` days from an array of dates
function buildDailyMap(dates, days) {
    const map = {};
    for (let i = days - 1; i >= 0; i--) {
        const d = daysAgo(i);
        map[d.toISOString().slice(0, 10)] = 0;
    }
    dates.forEach((dt) => {
        const key = new Date(dt).toISOString().slice(0, 10);
        if (key in map) map[key]++;
    });
    return Object.entries(map).map(([date, count]) => ({ date, count }));
}

// ─── Analytics ──────────────────────────────────────────────────────────────

// @desc    Get admin analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res) => {
    try {
        const days = parseInt(req.query.days, 10) || 30;
        const since = daysAgo(days - 1);

        // Parallel fetches
        const [
            totalUsers,
            newUsers,
            totalReports,
            newReports,
            totalContacts,
            newContacts,
            totalQuotes,
            genderDist,
            locationTop,
            contactStatusDist,
            avgQuitProb,
            reportsByDay,
            usersByDay,
            contactsByDay,
            recentUsers
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ createdAt: { $gte: since } }),
            Report.countDocuments(),
            Report.countDocuments({ createdAt: { $gte: since } }),
            Contact.countDocuments(),
            Contact.countDocuments({ createdAt: { $gte: since } }),
            Quote.countDocuments(),

            // Gender distribution
            User.aggregate([
                { $match: { 'profile.gender': { $exists: true, $ne: null } } },
                { $group: { _id: '$profile.gender', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),

            // Top 5 locations
            User.aggregate([
                { $match: { 'profile.location': { $exists: true, $ne: null, $ne: '' } } },
                { $group: { _id: '$profile.location', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ]),

            // Contact status breakdown
            Contact.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),

            // Average quit probability
            Report.aggregate([
                { $group: { _id: null, avg: { $avg: '$prediction.quit_probability' } } }
            ]),

            // Reports per day (raw dates)
            Report.find({ createdAt: { $gte: since } }).select('createdAt').lean(),

            // Users per day
            User.find({ createdAt: { $gte: since } }).select('createdAt').lean(),

            // Contacts per day
            Contact.find({ createdAt: { $gte: since } }).select('createdAt').lean(),

            // Recent 10 users
            User.find()
                .sort({ createdAt: -1 })
                .limit(10)
                .select('username email role createdAt lastLogin isActive')
                .lean()
        ]);

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalUsers,
                    newUsers,
                    totalReports,
                    newReports,
                    totalContacts,
                    newContacts,
                    totalQuotes,
                    avgQuitProbability: avgQuitProb[0]?.avg
                        ? Math.round(avgQuitProb[0].avg * 10) / 10
                        : 0
                },
                charts: {
                    reportsByDay: buildDailyMap(reportsByDay.map((r) => r.createdAt), days),
                    usersByDay: buildDailyMap(usersByDay.map((r) => r.createdAt), days),
                    contactsByDay: buildDailyMap(contactsByDay.map((r) => r.createdAt), days),
                    genderDistribution: genderDist.map((g) => ({ label: g._id, value: g.count })),
                    topLocations: locationTop.map((l) => ({ label: l._id, value: l.count })),
                    contactStatusBreakdown: contactStatusDist.map((c) => ({ label: c._id, value: c.count }))
                },
                recentUsers
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ─── User Management ────────────────────────────────────────────────────────

// @desc    Get all users (paginated + filterable)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
        const skip = (page - 1) * limit;
        const search = req.query.search || '';
        const role = req.query.role || '';

        const query = {};
        if (search) {
            query.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (role) query.role = role;

        const [users, total] = await Promise.all([
            User.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select('-password -resetPasswordToken -resetPasswordExpire')
                .lean(),
            User.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: users.length,
            total,
            pages: Math.ceil(total / limit),
            page,
            data: users
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update user role or active status
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
    try {
        const { role, isActive } = req.body;

        // Prevent admin from demoting themselves
        if (req.user.id === req.params.id && role && role !== 'admin') {
            return res.status(400).json({
                success: false,
                error: 'You cannot change your own admin role'
            });
        }

        const update = {};
        if (role !== undefined) update.role = role;
        if (isActive !== undefined) update.isActive = isActive;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            update,
            { new: true, runValidators: true }
        ).select('-password -resetPasswordToken -resetPasswordExpire');

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
    try {
        if (req.user.id === req.params.id) {
            return res.status(400).json({
                success: false,
                error: 'You cannot delete your own account from the admin panel'
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        // Also remove user's reports
        await Promise.all([
            user.deleteOne(),
            Report.deleteMany({ userId: req.params.id })
        ]);

        res.status(200).json({ success: true, message: 'User and their reports deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ─── Email Broadcast ─────────────────────────────────────────────────────────

// @desc    Send broadcast email to all users or specific group
// @route   POST /api/admin/broadcast
// @access  Private/Admin
exports.sendBroadcast = async (req, res) => {
    try {
        const { subject, message, targetRole } = req.body;

        if (!subject || !message) {
            return res.status(400).json({
                success: false,
                error: 'Subject and message are required'
            });
        }

        const query = targetRole && targetRole !== 'all' ? { role: targetRole } : {};
        const users = await User.find(query).select('email').lean();

        if (users.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No users found for the selected target'
            });
        }

        const emails = users.map((u) => u.email);
        const result = await sendBroadcastEmail(
            emails,
            subject,
            message,
            req.user.username || 'Admin'
        );

        res.status(200).json({
            success: true,
            message: `Broadcast sent to ${result.sent} recipient(s)`,
            data: result
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Reply to a contact message by email
// @route   POST /api/admin/contacts/:id/reply
// @access  Private/Admin
exports.replyToContact = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ success: false, error: 'Reply message is required' });
        }

        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ success: false, error: 'Contact not found' });
        }

        const { sendMail } = require('../services/emailService');
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
                <div style="background: linear-gradient(90deg, #059669, #10b981); color: #fff; padding: 24px;">
                    <h2 style="margin: 0;">Re: ${contact.subject}</h2>
                </div>
                <div style="padding: 28px; color: #1f2937; line-height: 1.7;">
                    <p>Hi <strong>${contact.name}</strong>,</p>
                    <p>${message.replace(/\n/g, '<br/>')}</p>
                    <p style="margin-top: 28px; color: #6b7280; font-size: 13px;">
                        This is a reply to your enquiry submitted on ${new Date(contact.createdAt).toLocaleDateString()}.
                    </p>
                    <p>Best regards,<br/>Smoking Cessation Support Team</p>
                </div>
            </div>
        `;

        await sendMail(contact.email, `Re: ${contact.subject}`, html);

        // Mark as replied
        contact.status = 'replied';
        contact.adminNotes = (contact.adminNotes ? contact.adminNotes + '\n' : '') +
            `[Reply sent ${new Date().toISOString()}]: ${message.slice(0, 100)}`;
        await contact.save();

        res.status(200).json({ success: true, message: 'Reply sent successfully', data: contact });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
