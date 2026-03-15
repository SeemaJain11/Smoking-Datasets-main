const express = require('express');
const {
    submitContact,
    getAllContacts,
    getContact,
    updateContactStatus,
    deleteContact
} = require('../controllers/contactController');
const { protect, authorize, checkAdminKey } = require('../middleware/auth');

const router = express.Router();

router.post('/', submitContact);

// Admin routes - can use either JWT auth or admin key
router.get('/', protect, authorize('admin'), getAllContacts);
router.route('/:id')
    .get(protect, authorize('admin'), getContact)
    .delete(protect, authorize('admin'), deleteContact);
router.put('/:id/status', protect, authorize('admin'), updateContactStatus);

module.exports = router;
