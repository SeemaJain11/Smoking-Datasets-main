const Report = require('../models/Report');
const cloudinary = require('../config/cloudinary');
const { spawn } = require('child_process');
const path = require('path');
const PDFDocument = require('pdfkit');

// @desc    Generate smoking cessation report
// @route   POST /api/reports/generate
// @access  Private
exports.generateReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const userData = req.body;

        // Validate required fields
        const requiredFields = [
            'age', 'gender', 'location', 'cigarettes_per_day', 
            'years_smoking', 'craving_level', 'stress_level',
            'physical_activity', 'support_system', 'nicotine_dependence',
            'reason_for_starting'
        ];

        for (const field of requiredFields) {
            if (userData[field] === undefined || userData[field] === null || userData[field] === '') {
                return res.status(400).json({
                    success: false,
                    error: `Missing required field: ${field}`
                });
            }
        }

        // Call Python ML model for prediction
        let prediction;
        let generatedBy = 'model';
        let fallbackReason = null;

        try {
            prediction = await callMLModel(userData);
        } catch (error) {
            console.log('⚠️ ML model failed, using fallback calculation');
            prediction = generateFallbackPrediction(userData);
            generatedBy = 'fallback';
            fallbackReason = 'ML model unavailable';
        }

        // Generate cessation plan text
        const reportText = generateCessationPlan(userData, prediction.quit_probability);

        // Generate PDF and upload to Cloudinary
        let pdfUrl = null;
        let cloudinaryPublicId = null;

        try {
            const pdfBuffer = await generatePDF(reportText, userData, prediction, {
                generatedBy,
                generatedAt: new Date()
            });
            const uploadResult = await uploadToCloudinary(pdfBuffer, userId);
            pdfUrl = uploadResult.secure_url;
            cloudinaryPublicId = uploadResult.public_id;
        } catch (error) {
            console.log('⚠️ PDF upload failed:', error.message);
        }

        // Save report to database
        const report = await Report.create({
            userId,
            userData,
            prediction: {
                quit_probability: prediction.quit_probability,
                generated_by: generatedBy,
                fallback_reason: fallbackReason
            },
            report: {
                text: reportText,
                pdfUrl,
                cloudinaryPublicId
            }
        });

        res.status(201).json({
            success: true,
            data: report,
            quit_probability: prediction.quit_probability,
            generated_by: generatedBy
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get user's reports
// @route   GET /api/reports/user
// @access  Private
exports.getUserReports = async (req, res) => {
    try {
        const reports = await Report.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .select('-__v');

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
exports.getReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                error: 'Report not found'
            });
        }

        // Make sure user is report owner or admin
        if (report.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                error: 'Not authorized to access this report'
            });
        }

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get all reports (Admin)
// @route   GET /api/reports/admin/all
// @access  Private/Admin
exports.getAllReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('userId', 'username email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Download report as PDF file
// @route   GET /api/reports/:id/download
// @access  Private
exports.downloadReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ success: false, error: 'Report not found' });
        }

        if (report.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        const reportText = report.report?.text || 'No report content available.';
        const pdfBuffer = await generatePDF(reportText, report.userData, report.prediction, {
            generatedBy: report.prediction?.generated_by || 'system',
            generatedAt: report.createdAt || new Date()
        });
        const filename = `smoking_cessation_report_${req.params.id}.pdf`;

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        return res.send(pdfBuffer);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
exports.deleteReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                error: 'Report not found'
            });
        }

        // Make sure user is report owner or admin
        if (report.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                error: 'Not authorized to delete this report'
            });
        }

        // Delete from Cloudinary if exists
        if (report.report.cloudinaryPublicId) {
            try {
                await cloudinary.uploader.destroy(
                    report.report.cloudinaryPublicId,
                    { resource_type: 'raw' }
                );
            } catch (error) {
                console.log('⚠️ Failed to delete from Cloudinary:', error.message);
            }
        }

        await report.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Report deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get generation statistics
// @route   GET /api/reports/stats/generation
// @access  Private/Admin
exports.getGenerationStats = async (req, res) => {
    try {
        const totalReports = await Report.countDocuments();
        const modelGenerated = await Report.countDocuments({ 'prediction.generated_by': 'model' });
        const fallbackGenerated = await Report.countDocuments({ 'prediction.generated_by': 'fallback' });

        // Get fallback reasons breakdown
        const fallbackReasons = await Report.aggregate([
            {
                $match: { 'prediction.generated_by': 'fallback' }
            },
            {
                $group: {
                    _id: '$prediction.fallback_reason',
                    count: { $sum: 1 }
                }
            }
        ]);

        const fallbackReasonsMap = {};
        fallbackReasons.forEach(item => {
            fallbackReasonsMap[item._id] = item.count;
        });

        res.status(200).json({
            success: true,
            stats: {
                total_reports: totalReports,
                model_generated: modelGenerated,
                fallback_generated: fallbackGenerated,
                model_percentage: totalReports > 0 ? ((modelGenerated / totalReports) * 100).toFixed(1) : 0,
                fallback_reasons: fallbackReasonsMap
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Helper Functions

// Call Python ML model
function callMLModel(userData) {
    return new Promise((resolve, reject) => {
        const pythonProcess = spawn('python', [
            path.join(__dirname, '../../ml_predict.py'),
            JSON.stringify(userData)
        ]);

        let dataString = '';
        let errorString = '';

        pythonProcess.stdout.on('data', (data) => {
            dataString += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorString += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`Python process exited with code ${code}: ${errorString}`));
            } else {
                try {
                    const result = JSON.parse(dataString);
                    resolve(result);
                } catch (error) {
                    reject(new Error('Failed to parse ML model output'));
                }
            }
        });

        setTimeout(() => {
            pythonProcess.kill();
            reject(new Error('ML model timeout'));
        }, 10000);
    });
}

// Fallback prediction using rule-based logic
function generateFallbackPrediction(userData) {
    const { age, cigarettes_per_day, years_smoking, stress_level, support_system } = userData;
    
    let riskScore = 0;
    
    if (cigarettes_per_day > 15) riskScore += 30;
    else if (cigarettes_per_day > 10) riskScore += 20;
    else riskScore += 10;
    
    if (years_smoking > 10) riskScore += 25;
    else if (years_smoking > 5) riskScore += 15;
    else riskScore += 5;
    
    if (age < 30) riskScore -= 10;
    else if (age > 50) riskScore += 10;
    
    if (stress_level >= 7) riskScore += 15;
    
    if (support_system >= 7) riskScore -= 15;
    else if (support_system >= 4) riskScore -= 5;
    
    const quit_probability = Math.max(10, Math.min(90, 100 - riskScore));
    
    return { quit_probability };
}

// Generate cessation plan text
function generateCessationPlan(userData, quitProbability) {
    const { location, gender, age, cigarettes_per_day, years_smoking } = userData;
    
    let plan = `PERSONALIZED SMOKING CESSATION PLAN\n\n`;
    plan += `Generated for: ${gender}, Age ${age}, ${location}\n`;
    plan += `Smoking History: ${cigarettes_per_day} cigarettes/day for ${years_smoking} years\n\n`;
    plan += `SUCCESS PROBABILITY: ${quitProbability.toFixed(1)}%\n\n`;
    
    if (quitProbability >= 60) {
        plan += `You have a good chance of quitting smoking successfully.\n\n`;
    } else if (quitProbability >= 40) {
        plan += `You have a moderate chance. Focus on recommended strategies.\n\n`;
    } else {
        plan += `Quitting will be challenging but achievable with proper support.\n\n`;
    }
    
    plan += `RECOMMENDED ACTIONS:\n`;
    plan += `1. Set a quit date within the next 2 weeks\n`;
    plan += `2. Inform family and friends for support\n`;
    plan += `3. Remove all smoking materials from your environment\n`;
    plan += `4. Identify your triggers and plan alternatives\n`;
    plan += `5. Consider nicotine replacement therapy (NRT)\n`;
    plan += `6. Join a support group or counseling program\n\n`;
    
    plan += `Remember: Every attempt to quit brings you closer to success!`;
    
    return plan;
}

// Generate a structured PDF report using PDFKit
async function generatePDF(text, userData, prediction, meta = {}) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const chunks = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const quitProbability = Number(prediction?.quit_probability || 0).toFixed(1);
        const riskLevel =
            Number(quitProbability) >= 70
                ? 'Low relapse risk'
                : Number(quitProbability) >= 45
                    ? 'Moderate relapse risk'
                    : 'High relapse risk';

        const formatDate = (dateValue) => {
            const d = new Date(dateValue);
            return Number.isNaN(d.getTime()) ? 'N/A' : d.toLocaleString('en-IN');
        };

        const addSectionTitle = (title) => {
            doc.moveDown(0.6);
            doc.fontSize(14).fillColor('#1d4ed8').font('Helvetica-Bold').text(title);
            doc.moveDown(0.2);
            doc.strokeColor('#bfdbfe').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
            doc.moveDown(0.4);
            doc.fillColor('#111827').font('Helvetica');
        };

        doc.rect(0, 0, 595, 95).fill('#1e3a8a');
        doc.fillColor('white').fontSize(22).font('Helvetica-Bold').text('Personalized Smoking Cessation Plan Report', 50, 34);
        doc.fontSize(10).font('Helvetica').text(`Generated: ${formatDate(meta.generatedAt || new Date())}`, 50, 68);

        doc.moveDown(5);
        addSectionTitle('1. User Profile Summary');
        doc.fontSize(11)
            .text(`Name: ${userData?.username || userData?.name || 'N/A'}`)
            .text(`Gender: ${userData?.gender || 'N/A'}`)
            .text(`Age: ${userData?.age ?? 'N/A'}`)
            .text(`Location: ${userData?.location || 'N/A'}`)
            .text(`Smoking Duration: ${userData?.years_smoking ?? 'N/A'} years`)
            .text(`Cigarettes per Day: ${userData?.cigarettes_per_day ?? 'N/A'}`)
            .text(`Reason for Starting: ${userData?.reason_for_starting || 'N/A'}`);

        addSectionTitle('2. Risk and Success Analysis');
        doc.fontSize(11)
            .text(`Predicted Quit Success Probability: ${quitProbability}%`, { continued: true })
            .font('Helvetica-Bold').text(`  (${riskLevel})`)
            .font('Helvetica')
            .text(`Model Source: ${meta.generatedBy || prediction?.generated_by || 'model'}`)
            .text(`Craving Level: ${userData?.craving_level ?? 'N/A'} / 10`)
            .text(`Stress Level: ${userData?.stress_level ?? 'N/A'} / 10`)
            .text(`Support System: ${userData?.support_system ?? 'N/A'} / 10`)
            .text(`Nicotine Dependence: ${userData?.nicotine_dependence ?? 'N/A'} / 10`);

        addSectionTitle('3. Recommended Action Plan');
        const actionItems = [
            'Set a quit date within the next 14 days and announce it to a close person.',
            'Remove cigarettes/lighters from your room, bag, vehicle, and workplace.',
            'Use 4D strategy for cravings: Delay, Deep breathing, Drink water, Distract.',
            'Replace smoking triggers with short habits (walk, gum, pushups, journaling).',
            'Track daily cravings and smoking status in your dashboard every evening.',
            'Consult counselor/therapist if stress or relapse urges remain high for a week.'
        ];
        actionItems.forEach((item, index) => {
            doc.text(`${index + 1}. ${item}`);
        });

        addSectionTitle('4. Recovery Milestones');
        const milestones = [
            '20 minutes: Heart rate and blood pressure begin to normalize.',
            '12 hours: Blood carbon monoxide returns to normal range.',
            '2-3 days: Nicotine leaves the body; smell and taste begin improving.',
            '2-12 weeks: Circulation and lung function continue improving.',
            '1 year: Risk of coronary heart disease is roughly half of a smoker.'
        ];
        milestones.forEach((milestone) => doc.text(`- ${milestone}`));

        addSectionTitle('5. Personal Notes and Guidance');
        doc.fontSize(11).text(text || 'No generated narrative available.', {
            align: 'left'
        });

        doc.moveDown(1.5);
        doc.fontSize(9).fillColor('#6b7280')
            .text('Disclaimer: This report is informational and not a replacement for licensed medical advice.', {
                align: 'center'
            });

        doc.end();
    });
}

// Upload to Cloudinary
async function uploadToCloudinary(buffer, userId) {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'smoking_reports',
                resource_type: 'raw',
                public_id: `report_${userId}_${Date.now()}`,
                format: 'pdf'
            },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        
        uploadStream.end(buffer);
    });
}

module.exports = exports;
