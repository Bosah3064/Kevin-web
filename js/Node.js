// server.js - Complete backend with image upload
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files
app.use('/uploads', express.static('uploads'));
app.use('/img', express.static('public/img'));
app.use('/css', express.static('public/css'));
app.use('/js', express.static('public/js'));

// Ensure upload directories exist
const uploadDirs = ['uploads', 'uploads/posts', 'uploads/temp'];
uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// ---- Image Upload Configuration ----
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/posts/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-');
        cb(null, name + '-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: fileFilter
});

// ---- Blog Posts Storage ----
const postsFile = path.join(__dirname, 'data', 'posts.json');

// Ensure data directory exists
if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
}

// Load posts
function loadPosts() {
    try {
        if (fs.existsSync(postsFile)) {
            const data = fs.readFileSync(postsFile, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading posts:', error);
    }
    return [];
}

// Save posts
function savePosts(posts) {
    try {
        fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving posts:', error);
        return false;
    }
}

// ---- Routes ----

// 1. Image Upload Endpoint
app.post('/api/upload-image', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file uploaded'
            });
        }

        // Generate the public URL
        const imageUrl = `${req.protocol}://${req.get('host')}/uploads/posts/${req.file.filename}`;

        res.json({
            success: true,
            url: imageUrl,
            filename: req.file.filename,
            size: req.file.size,
            mimetype: req.file.mimetype
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to upload image'
        });
    }
});

// 2. Base64 Image Upload (for copy-paste from editor)
app.post('/api/upload-base64', (req, res) => {
    try {
        const { image } = req.body;
        if (!image) {
            return res.status(400).json({
                success: false,
                error: 'No image data provided'
            });
        }

        // Parse base64
        const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            return res.status(400).json({
                success: false,
                error: 'Invalid image data'
            });
        }

        const mimeType = matches[1];
        const base64Data = matches[2];
        const ext = mimeType.split('/')[1] || 'png';
        const filename = `paste-${Date.now()}-${Math.round(Math.random() * 1E9)}.${ext}`;
        const filepath = path.join('uploads/posts', filename);

        // Save file
        fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));

        const imageUrl = `${req.protocol}://${req.get('host')}/uploads/posts/${filename}`;

        res.json({
            success: true,
            url: imageUrl,
            filename: filename
        });
    } catch (error) {
        console.error('Base64 upload error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process image'
        });
    }
});

// 3. Publish Blog Post
app.post('/api/publish', (req, res) => {
    try {
        const {
            title, slug, category, author,
            imageUrl, content, metaDescription,
            date, action, seoScore, region,
            localRelevance
        } = req.body;

        // Validate
        if (!title || !content || !category || !author) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Create post object
        const newPost = {
            id: Date.now().toString(36),
            title: title.trim(),
            slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
            category: category,
            author: author,
            imageUrl: imageUrl || '/img/blog-default.jpg',
            content: content,
            metaDescription: metaDescription || title.substring(0, 160),
            date: date || new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            }),
            publishedAt: new Date().toISOString(),
            status: action === 'publish' ? 'published' : 'draft',
            seoScore: seoScore || 0,
            region: region || 'both',
            localRelevance: localRelevance || 'Medium',
            readingTime: Math.ceil(content.replace(/<[^>]*>/g, ' ').split(/\s+/).length / 200)
        };

        // Load existing posts
        const posts = loadPosts();

        if (action === 'publish') {
            // Check if slug exists
            const existing = posts.findIndex(p => p.slug === newPost.slug && p.status === 'published');
            if (existing !== -1) {
                // Update existing
                posts[existing] = { ...posts[existing], ...newPost, updatedAt: new Date().toISOString() };
            } else {
                // Add new
                posts.unshift(newPost);
            }
        } else {
            // Draft
            posts.unshift({ ...newPost, status: 'draft' });
        }

        // Save
        if (!savePosts(posts)) {
            return res.status(500).json({
                success: false,
                message: 'Failed to save post'
            });
        }

        // Generate HTML file for the post (for static serving)
        if (action === 'publish') {
            generatePostHTML(newPost);
        }

        res.json({
            success: true,
            message: action === 'publish' ? 'Post published successfully' : 'Draft saved successfully',
            url: `blog/${newPost.slug}.html`,
            post: newPost,
            action: action
        });

    } catch (error) {
        console.error('Publish error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to publish post: ' + error.message
        });
    }
});

// 4. Get all posts
app.get('/api/posts', (req, res) => {
    try {
        const posts = loadPosts();
        res.json({
            success: true,
            posts: posts.filter(p => p.status === 'published')
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to load posts'
        });
    }
});

// 5. Get single post
app.get('/api/posts/:slug', (req, res) => {
    try {
        const posts = loadPosts();
        const post = posts.find(p => p.slug === req.params.slug && p.status === 'published');
        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }
        res.json({ success: true, post });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to load post'
        });
    }
});

// ---- Generate HTML for blog post ----
function generatePostHTML(post) {
    try {
        const template = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${post.title} | Imeka Consult Ltd</title>
    <meta name="description" content="${post.metaDescription || post.title}">
    <meta property="og:title" content="${post.title}">
    <meta property="og:description" content="${post.metaDescription || post.title}">
    <meta property="og:image" content="${post.imageUrl}">
    <meta property="og:type" content="article">
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/blog.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
</head>
<body>
    <header class="header">
        <div class="container">
            <div class="logo-container">
                <a href="/index.html" class="logo">
                    <img src="/img/favicon.svg" alt="Imeka Consult Ltd" width="150" height="40">
                </a>
            </div>
            <nav class="main-nav">
                <ul>
                    <li><a href="/index.html">Home</a></li>
                    <li><a href="/index.html#about">About</a></li>
                    <li><a href="/index.html#services">Services</a></li>
                    <li><a href="/index.html#industries">Industries</a></li>
                    <li><a href="/blog.html">Insights</a></li>
                    <li><a href="/index.html#contact" class="cta-nav">Contact</a></li>
                </ul>
            </nav>
            <button class="mobile-toggle" aria-label="Toggle navigation">
                <span></span><span></span><span></span>
            </button>
        </div>
    </header>

    <article class="blog-post">
        <div class="container">
            <div class="blog-post-header">
                <div class="breadcrumb">
                    <a href="/index.html">Home</a> / 
                    <a href="/blog.html">Insights</a> / 
                    <span>${post.category}</span>
                </div>
                <h1>${post.title}</h1>
                <div class="blog-meta">
                    <div class="author">
                        <img src="/img/kevo.jpeg" alt="${post.author}">
                        <div>
                            <span>By ${post.author}</span>
                            <span>${post.date}</span>
                        </div>
                    </div>
                    <div class="share-buttons">
                        <span>Share:</span>
                        <a href="#" aria-label="Share on Facebook"><i class="fab fa-facebook-f"></i></a>
                        <a href="#" aria-label="Share on Twitter"><i class="fab fa-twitter"></i></a>
                        <a href="#" aria-label="Share on LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                        <a href="#" aria-label="Share on WhatsApp"><i class="fab fa-whatsapp"></i></a>
                    </div>
                </div>
            </div>
            <div class="blog-post-content">
                <div class="content">
                    ${post.content}
                </div>
            </div>
        </div>
    </article>

    <footer class="footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <img src="/img/favicon.svg" alt="Imeka Consult Ltd" width="150" height="40">
                    <p>Providing expert financial solutions to Kenya and Rwandan & Rwandan businesses.</p>
                </div>
                <div class="footer-col">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><a href="/index.html">Home</a></li>
                        <li><a href="/index.html#about">About</a></li>
                        <li><a href="/index.html#services">Services</a></li>
                        <li><a href="/blog.html">Insights</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h3>Contact</h3>
                    <ul class="contact-info">
                        <li><i class="fas fa-map-marker-alt"></i> Nairobi, Kenya and Rwanda & Kigali, Rwanda</li>
                        <li><i class="fas fa-phone-alt"></i> +254 705 544 528</li>
                        <li><i class="fas fa-envelope"></i> info@imeka1.com</li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2025 Imeka Consult Ltd. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script src="/js/main.js"></script>
</body>
</html>`;

        // Ensure blog directory exists
        if (!fs.existsSync('blog')) {
            fs.mkdirSync('blog');
        }

        const filepath = path.join('blog', `${post.slug}.html`);
        fs.writeFileSync(filepath, template);
        console.log(`Generated: ${filepath}`);

    } catch (error) {
        console.error('Error generating post HTML:', error);
    }
}

// ---- Serve the admin page ----
app.get('/admin/publish', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin', 'publish.html'));
});

// ---- Start server ----
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Admin: http://localhost:${PORT}/admin/publish`);
});