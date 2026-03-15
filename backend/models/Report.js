const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userData: {
        age: {
            type: Number,
            required: true
        },
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other'],
            required: true
        },
        location: {
            type: String,
            required: true
        },
        cigarettes_per_day: {
            type: Number,
            required: true
        },
        years_smoking: {
            type: Number,
            required: true
        },
        previous_attempts: {
            type: Number,
            default: 0
        },
        craving_level: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        stress_level: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        physical_activity: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        support_system: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        nicotine_dependence: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        reason_for_starting: {
            type: String,
            required: true
        }
    },
    prediction: {
        quit_probability: {
            type: Number,
            required: true
        },
        generated_by: {
            type: String,
            enum: ['model', 'fallback'],
            required: true
        },
        fallback_reason: {
            type: String
        }
    },
    report: {
        text: {
            type: String,
            required: true
        },
        pdfUrl: {
            type: String
        },
        cloudinaryPublicId: {
            type: String
        }
    },
    status: {
        type: String,
        enum: ['active', 'archived'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Index for faster queries
reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ 'prediction.generated_by': 1 });

module.exports = mongoose.model('Report', reportSchema);
