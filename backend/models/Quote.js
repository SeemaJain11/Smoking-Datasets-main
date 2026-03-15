const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
    quote_text: {
        type: String,
        required: [true, 'Please provide quote text'],
        trim: true,
        minlength: [10, 'Quote must be at least 10 characters long']
    },
    author: {
        type: String,
        required: [true, 'Please provide author name'],
        default: 'Unknown',
        trim: true
    },
    category: {
        type: String,
        enum: ['motivation', 'health', 'success', 'general'],
        default: 'motivation'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for active quotes
quoteSchema.index({ isActive: 1 });

module.exports = mongoose.model('Quote', quoteSchema);
