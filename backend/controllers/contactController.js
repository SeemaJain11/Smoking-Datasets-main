const Contact = require('../models/Contact');
const {
    sendConfirmationEmail,
    sendAdminNotification
} = require('../services/emailService');

// @desc    Submit contact form
// @route   POST /api/contacts
// @access  Public
exports.submitContact = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const contact = await Contact.create({
            name,
            email,
            subject,
            message
        });

        const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
        const emailJobs = [
            sendConfirmationEmail(email, name)
        ];

        if (adminEmail) {
            emailJobs.push(
                sendAdminNotification(adminEmail, {
                    type: 'contact_submission',
                    name,
                    email,
                    subject,
                    message,
                    submittedAt: new Date().toISOString()
                })
            );
        }

        const emailResults = await Promise.allSettled(emailJobs);
        emailResults
            .filter((result) => result.status === 'rejected')
            .forEach((result) => {
                console.error('Contact email warning:', result.reason?.message || result.reason);
            });

        res.status(201).json({
            success: true,
            message: 'Contact form submitted successfully',
            data: contact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get all contacts
// @route   GET /api/contacts
// @access  Private/Admin
exports.getAllContacts = async (req, res) => {
    try {
        const { status } = req.query;
        
        const query = status ? { status } : {};
        
        const contacts = await Contact.find(query)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: contacts.length,
            data: contacts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single contact
// @route   GET /api/contacts/:id
// @access  Private/Admin
exports.getContact = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                error: 'Contact not found'
            });
        }

        res.status(200).json({
            success: true,
            data: contact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update contact status
// @route   PUT /api/contacts/:id/status
// @access  Private/Admin
exports.updateContactStatus = async (req, res) => {
    try {
        const { status, adminNotes } = req.body;

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { status, adminNotes },
            {
                new: true,
                runValidators: true
            }
        );

        if (!contact) {
            return res.status(404).json({
                success: false,
                error: 'Contact not found'
            });
        }

        res.status(200).json({
            success: true,
            data: contact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
exports.deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                error: 'Contact not found'
            });
        }

        await contact.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Contact deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

module.exports = exports;
