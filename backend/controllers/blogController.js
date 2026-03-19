const Blog = require('../models/Blog');

// helper: unique slug
async function uniqueSlug(base) {
    let slug = base
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 100);

    let exists = await Blog.findOne({ slug });
    if (!exists) return slug;
    let suffix = 1;
    while (await Blog.findOne({ slug: `${slug}-${suffix}` })) suffix++;
    return `${slug}-${suffix}`;
}

// ─── Public routes ───────────────────────────────────────────────────────────

// @desc    Get all published blogs (public, paginated)
// @route   GET /api/blogs
exports.getPublishedBlogs = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit, 10) || 9, 50);
        const skip = (page - 1) * limit;
        const { category, tag, search, featured } = req.query;

        const query = { status: 'published' };
        if (category) query.category = category;
        if (tag) query.tags = tag;
        if (featured === 'true') query.featured = true;
        if (search) query.$text = { $search: search };

        const [blogs, total] = await Promise.all([
            Blog.find(query)
                .sort({ publishedAt: -1 })
                .skip(skip)
                .limit(limit)
                .select('-content')
                .populate('author', 'username')
                .lean(),
            Blog.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: blogs.length,
            total,
            pages: Math.ceil(total / limit),
            page,
            data: blogs
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get single published blog by slug (increments views)
// @route   GET /api/blogs/:slug
exports.getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOneAndUpdate(
            { slug: req.params.slug, status: 'published' },
            { $inc: { views: 1 } },
            { new: true }
        ).populate('author', 'username');

        if (!blog) {
            return res.status(404).json({ success: false, error: 'Blog post not found' });
        }

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ─── Admin routes ─────────────────────────────────────────────────────────────

// @desc    Get all blogs (admin, all statuses)
// @route   GET /api/admin/blogs
exports.adminGetBlogs = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
        const skip = (page - 1) * limit;
        const { status, category, search } = req.query;

        const query = {};
        if (status) query.status = status;
        if (category) query.category = category;
        if (search) query.$text = { $search: search };

        const [blogs, total] = await Promise.all([
            Blog.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select('-content')
                .populate('author', 'username email')
                .lean(),
            Blog.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: blogs.length,
            total,
            pages: Math.ceil(total / limit),
            page,
            data: blogs
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get single blog by ID (admin)
// @route   GET /api/admin/blogs/:id
exports.adminGetBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('author', 'username email');
        if (!blog) return res.status(404).json({ success: false, error: 'Blog not found' });
        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Create blog
// @route   POST /api/admin/blogs
exports.createBlog = async (req, res) => {
    try {
        const { title, excerpt, content, category, tags, status, featured, coverImage, seo } = req.body;

        const slug = await uniqueSlug(title);
        const blog = await Blog.create({
            title,
            slug,
            excerpt,
            content,
            category,
            tags: tags || [],
            status: status || 'draft',
            featured: featured || false,
            coverImage: coverImage || {},
            seo: seo || {},
            author: req.user._id,
            authorName: req.user.username,
            publishedAt: status === 'published' ? new Date() : null
        });

        res.status(201).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update blog
// @route   PUT /api/admin/blogs/:id
exports.updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ success: false, error: 'Blog not found' });

        const { title, excerpt, content, category, tags, status, featured, coverImage, seo } = req.body;

        // Re-generate slug if title changed
        if (title && title !== blog.title) {
            blog.slug = await uniqueSlug(title);
        }

        if (title !== undefined) blog.title = title;
        if (excerpt !== undefined) blog.excerpt = excerpt;
        if (content !== undefined) blog.content = content;
        if (category !== undefined) blog.category = category;
        if (tags !== undefined) blog.tags = tags;
        if (featured !== undefined) blog.featured = featured;
        if (coverImage !== undefined) blog.coverImage = coverImage;
        if (seo !== undefined) blog.seo = { ...blog.seo, ...seo };

        // Handle publish transition
        if (status !== undefined) {
            if (status === 'published' && blog.status !== 'published') {
                blog.publishedAt = new Date();
            }
            blog.status = status;
        }

        await blog.save();
        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete blog
// @route   DELETE /api/admin/blogs/:id
exports.deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ success: false, error: 'Blog not found' });
        await blog.deleteOne();
        res.status(200).json({ success: true, message: 'Blog deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
