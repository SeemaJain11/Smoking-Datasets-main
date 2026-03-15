const express = require('express');
const {
    getDailyQuote,
    getRandomQuote,
    getAllQuotes,
    getQuote,
    createQuote,
    updateQuote,
    deleteQuote
} = require('../controllers/quoteController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/daily', getDailyQuote);
router.get('/random', getRandomQuote);
router.get('/', protect, authorize('admin'), getAllQuotes);
router.post('/', protect, authorize('admin'), createQuote);
router.route('/:id')
    .get(getQuote)
    .put(protect, authorize('admin'), updateQuote)
    .delete(protect, authorize('admin'), deleteQuote);

module.exports = router;
