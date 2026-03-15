const Quote = require('../models/Quote');

// @desc    Get daily quote
// @route   GET /api/quotes/daily
// @access  Public
exports.getDailyQuote = async (req, res) => {
    try {
        const quotes = await Quote.find({ isActive: true });

        if (!quotes || quotes.length === 0) {
            // Initialize default quotes if none exist
            await initializeDefaultQuotes();
            const newQuotes = await Quote.find({ isActive: true });
            return res.status(200).json({
                success: true,
                data: newQuotes[0]
            });
        }

        // Select quote based on day of year
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        const selectedQuote = quotes[dayOfYear % quotes.length];

        res.status(200).json({
            success: true,
            data: selectedQuote
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get random quote
// @route   GET /api/quotes/random
// @access  Public
exports.getRandomQuote = async (req, res) => {
    try {
        const count = await Quote.countDocuments({ isActive: true });

        if (count === 0) {
            await initializeDefaultQuotes();
        }

        const randomIndex = Math.floor(Math.random() * count);
        const quote = await Quote.findOne({ isActive: true }).skip(randomIndex);

        res.status(200).json({
            success: true,
            data: quote
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get all quotes
// @route   GET /api/quotes
// @access  Private/Admin
exports.getAllQuotes = async (req, res) => {
    try {
        const quotes = await Quote.find()
            .populate('createdBy', 'username')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: quotes.length,
            data: quotes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single quote
// @route   GET /api/quotes/:id
// @access  Public
exports.getQuote = async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id);

        if (!quote) {
            return res.status(404).json({
                success: false,
                error: 'Quote not found'
            });
        }

        res.status(200).json({
            success: true,
            data: quote
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Create new quote
// @route   POST /api/quotes
// @access  Private/Admin
exports.createQuote = async (req, res) => {
    try {
        const { quote_text, author, category } = req.body;

        const quote = await Quote.create({
            quote_text,
            author,
            category,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            data: quote
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update quote
// @route   PUT /api/quotes/:id
// @access  Private/Admin
exports.updateQuote = async (req, res) => {
    try {
        const { quote_text, author, category, isActive } = req.body;

        const quote = await Quote.findByIdAndUpdate(
            req.params.id,
            { quote_text, author, category, isActive },
            {
                new: true,
                runValidators: true
            }
        );

        if (!quote) {
            return res.status(404).json({
                success: false,
                error: 'Quote not found'
            });
        }

        res.status(200).json({
            success: true,
            data: quote
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete quote
// @route   DELETE /api/quotes/:id
// @access  Private/Admin
exports.deleteQuote = async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id);

        if (!quote) {
            return res.status(404).json({
                success: false,
                error: 'Quote not found'
            });
        }

        await quote.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Quote deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Helper function to initialize default quotes
async function initializeDefaultQuotes() {
    const defaultQuotes = [
        {
            quote_text: "Every day is a new opportunity to quit smoking and embrace a healthier life.",
            author: "Unknown",
            category: "motivation"
        },
        {
            quote_text: "The best time to quit smoking was yesterday. The second best time is now.",
            author: "Anonymous",
            category: "motivation"
        },
        {
            quote_text: "Quitting smoking is easy. I've done it a thousand times.",
            author: "Mark Twain",
            category: "general"
        },
        {
            quote_text: "Your health is an investment, not an expense. Quit smoking today.",
            author: "Unknown",
            category: "health"
        },
        {
            quote_text: "You don't have to be great to start, but you have to start to be great at quitting.",
            author: "Zig Ziglar",
            category: "motivation"
        },
        {
            quote_text: "Smoking is a habit that drains your money and kills you slowly, one puff at a time.",
            author: "Unknown",
            category: "health"
        },
        {
            quote_text: "The difference between try and triumph is just a little umph!",
            author: "Marvin Phillips",
            category: "success"
        },
        {
            quote_text: "Believe you can and you're halfway there. You can quit smoking!",
            author: "Theodore Roosevelt",
            category: "motivation"
        },
        {
            quote_text: "Success is not final, failure is not fatal. It's the courage to quit that counts.",
            author: "Winston Churchill",
            category: "success"
        },
        {
            quote_text: "Your life is worth more than a cigarette. Choose health, choose life.",
            author: "Unknown",
            category: "health"
        }
    ];

    await Quote.insertMany(defaultQuotes);
}

module.exports = exports;
