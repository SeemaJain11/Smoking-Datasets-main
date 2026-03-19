const express = require('express');
const {
    getAnalytics,
    getUsers,
    updateUser,
    deleteUser,
    sendBroadcast,
    replyToContact
} = require('../controllers/adminController');
const {
    adminGetBlogs,
    adminGetBlog,
    createBlog,
    updateBlog,
    deleteBlog
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.route('/users/:id')
    .put(updateUser)
    .delete(deleteUser);
router.post('/broadcast', sendBroadcast);
router.post('/contacts/:id/reply', replyToContact);

// Blog management
router.route('/blogs')
    .get(adminGetBlogs)
    .post(createBlog);
router.route('/blogs/:id')
    .get(adminGetBlog)
    .put(updateBlog)
    .delete(deleteBlog);

module.exports = router;
