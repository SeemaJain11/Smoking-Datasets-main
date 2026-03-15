const path = require('path');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function sendMail(to, subject, html) {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            throw new Error('EMAIL_USER and EMAIL_PASS must be set in .env');
        }

        if (!to) {
            throw new Error('Recipient email is required');
        }

        const info = await transporter.sendMail({
            from: `"Smoking Cessation" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html
        });

        return info;
    } catch (error) {
        console.error('sendMail failed:', error.message);
        throw error;
    }
}

async function sendConfirmationEmail(userEmail, userName) {
    try {
        const safeName = escapeHtml(userName || 'there');
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
                <div style="background: linear-gradient(90deg, #2563eb, #4f46e5); color: #fff; padding: 20px;">
                    <h2 style="margin: 0;">Submission Received</h2>
                </div>
                <div style="padding: 20px; color: #1f2937; line-height: 1.6;">
                    <p>Hi <strong>${safeName}</strong>,</p>
                    <p>Thank you for your submission. We have received your details successfully.</p>
                    <p>Our team will review the information and reach out if needed.</p>
                    <p style="margin-top: 24px;">Regards,<br/>Smoking Cessation Team</p>
                </div>
            </div>
        `;

        return await sendMail(userEmail, 'We received your submission', html);
    } catch (error) {
        console.error('sendConfirmationEmail failed:', error.message);
        throw error;
    }
}

async function sendAdminNotification(adminEmail, userData) {
    try {
        const rows = Object.entries(userData || {}).map(([key, value]) => {
            const label = escapeHtml(key);
            const cellValue = escapeHtml(value === undefined || value === null ? '' : value);
            return `<tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: 600;">${label}</td><td style="padding: 8px; border: 1px solid #e5e7eb;">${cellValue}</td></tr>`;
        }).join('');

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
                <div style="background: #111827; color: #fff; padding: 20px;">
                    <h2 style="margin: 0;">New User Submission</h2>
                </div>
                <div style="padding: 20px; color: #1f2937;">
                    <p>A new submission has been received. Details are below:</p>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
                        ${rows || '<tr><td style="padding: 8px; border: 1px solid #e5e7eb;">No data provided</td></tr>'}
                    </table>
                </div>
            </div>
        `;

        return await sendMail(adminEmail, 'New submission received', html);
    } catch (error) {
        console.error('sendAdminNotification failed:', error.message);
        throw error;
    }
}

module.exports = {
    sendMail,
    sendConfirmationEmail,
    sendAdminNotification
};

if (require.main === module) {
    (async () => {
        try {
            const testUserEmail = process.env.TEST_USER_EMAIL || process.env.EMAIL_USER;
            const testUserName = process.env.TEST_USER_NAME || 'Test User';
            const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

            const userData = {
                name: testUserName,
                email: testUserEmail,
                phone: '+91-90000-00000',
                message: 'This is a test submission from emailService.js',
                submittedAt: new Date().toISOString()
            };

            console.log('Sending user confirmation email...');
            await sendConfirmationEmail(testUserEmail, testUserName);
            console.log('User confirmation email sent.');

            console.log('Sending admin notification email...');
            await sendAdminNotification(adminEmail, userData);
            console.log('Admin notification email sent.');

            console.log('Both email test calls completed successfully.');
        } catch (error) {
            console.error('Email test run failed:', error.message);
            process.exitCode = 1;
        }
    })();
}
