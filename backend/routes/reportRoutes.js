const express = require('express');
const {
    generateReport,
    getUserReports,
    getReport,
    getAllReports,
    deleteReport,
    downloadReport,
    getGenerationStats
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/generate', protect, generateReport);
router.get('/user', protect, getUserReports);
router.get('/stats/generation', protect, authorize('admin'), getGenerationStats);
router.get('/admin/all', protect, authorize('admin'), getAllReports);
router.route('/:id')
    .get(protect, getReport)
    .delete(protect, deleteReport);
router.get('/:id/download', protect, downloadReport);

module.exports = router;
