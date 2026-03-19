const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a blog title'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    excerpt: {
        type: String,
        required: [true, 'Please provide an excerpt'],
        maxlength: [500, 'Excerpt cannot exceed 500 characters']
    },
    content: {
        type: String,
        required: [true, 'Please provide blog content']
    },
    coverImage: {
        url: String,
        alt: String
    },
    category: {
        type: String,
        enum: ['Quit Tips', 'Health Benefits', 'Success Stories', 'Science & Research', 'Mental Health', 'Nutrition', 'Exercise', 'News', 'General'],
        default: 'General'
    },
    tags: [String],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    authorName: String,
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    publishedAt: Date,
    // SEO fields
    seo: {
        metaTitle: {
            type: String,
            maxlength: [70, 'Meta title cannot exceed 70 characters']
        },
        metaDescription: {
            type: String,
            maxlength: [160, 'Meta description cannot exceed 160 characters']
        },
        keywords: [String],
        canonicalUrl: String,
        ogTitle: String,
        ogDescription: String,
        ogImage: String,
        noIndex: { type: Boolean, default: false }
    },
    readTimeMinutes: { type: Number, default: 1 },
    views: { type: Number, default: 0 },
    featured: { type: Boolean, default: false }
}, {
    timestamps: true
});

// Auto-generate slug from title before saving
blogSchema.pre('save', function (next) {
    if (this.isModified('title') && !this.slug) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .slice(0, 100);
    }
    // Auto-calculate read time (~200 words/min)
    if (this.isModified('content') && this.content) {
        const words = this.content.trim().split(/\s+/).length;
        this.readTimeMinutes = Math.max(1, Math.ceil(words / 200));
    }
    // Auto-fill SEO fields from main fields if empty
    if (!this.seo) this.seo = {};
    if (!this.seo.metaTitle) this.seo.metaTitle = this.title.slice(0, 70);
    if (!this.seo.metaDescription) this.seo.metaDescription = this.excerpt.slice(0, 160);
    next();
});

blogSchema.index({ slug: 1 });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Blog', blogSchema);
