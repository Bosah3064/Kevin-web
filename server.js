const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// DOMAIN CONFIGURATION
// ============================================
const DOMAIN = 'https://imeka1.com';

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ============================================
// SERVE STATIC FILES FROM BOTH LOCATIONS
// ============================================

// Serve website files from public_html FIRST (priority)
app.use(express.static(path.join(__dirname, '../public_html')));

// Also serve from current directory (nodeapp) as fallback
app.use(express.static(path.join(__dirname, '')));

// Serve uploads folder
app.use('/uploads', express.static(path.join(__dirname, '../public_html/uploads')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve other static folders
app.use('/img', express.static(path.join(__dirname, '../public_html/img')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use('/css', express.static(path.join(__dirname, '../public_html/css')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, '../public_html/js')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/videos', express.static(path.join(__dirname, '../public_html/videos')));
app.use('/videos', express.static(path.join(__dirname, 'videos')));

// ============================================
// ENSURE DIRECTORIES EXIST WITH PERMISSIONS
// ============================================
const uploadDirs = ['uploads', 'uploads/posts', 'uploads/temp', 'data'];
uploadDirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`📁 Created: ${dir}`);
  }
  try {
    fs.chmodSync(fullPath, 0o755);
  } catch (e) {
    // Ignore permission errors
  }
});

// Also create in public_html if needed
const publicDirs = ['uploads', 'uploads/posts', 'data'];
publicDirs.forEach(dir => {
  const fullPath = path.join(__dirname, '../public_html', dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`📁 Created: ../public_html/${dir}`);
  }
});

// ============================================
// IMAGE UPLOAD CONFIGURATION
// ============================================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Save to public_html/uploads/posts so images are accessible
    const uploadPath = path.join(__dirname, '../public_html/uploads/posts');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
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
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter
});

// ============================================
// BLOG POSTS STORAGE - Use public_html/data
// ============================================
const postsFile = path.join(__dirname, '../public_html/data', 'posts.json');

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

function savePosts(posts) {
  try {
    const dataDir = path.join(__dirname, '../public_html/data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving posts:', error);
    return false;
  }
}

// ============================================
// ROUTES
// ============================================

// ---- 1. IMAGE UPLOAD ENDPOINT ----
app.post('/api/upload-image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file uploaded'
      });
    }

    const imageUrl = `${DOMAIN}/uploads/posts/${req.file.filename}`;

    console.log(`✅ Image uploaded: ${req.file.filename}`);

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
      error: 'Failed to upload image: ' + error.message
    });
  }
});

// ---- 2. BASE64 IMAGE UPLOAD ----
app.post('/api/upload-base64', (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({
        success: false,
        error: 'No image data provided'
      });
    }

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
    const filepath = path.join(__dirname, '../public_html/uploads/posts', filename);

    // Ensure directory exists
    const uploadDir = path.join(__dirname, '../public_html/uploads/posts');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));

    const imageUrl = `${DOMAIN}/uploads/posts/${filename}`;

    res.json({
      success: true,
      url: imageUrl,
      filename: filename
    });
  } catch (error) {
    console.error('Base64 upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process image: ' + error.message
    });
  }
});

// ---- 3. PUBLISH BLOG POST ----
app.post('/api/publish', (req, res) => {
  try {
    const {
      title, slug, category, author,
      imageUrl, content, metaDescription,
      date, action, seoScore
    } = req.body;

    if (!title || !content || !category || !author) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    let processedImageUrl = imageUrl || '/img/blog-default.jpg';
    if (processedImageUrl.startsWith('/uploads/')) {
      processedImageUrl = DOMAIN + processedImageUrl;
    } else if (!processedImageUrl.startsWith('http') && !processedImageUrl.startsWith('/')) {
      processedImageUrl = DOMAIN + '/' + processedImageUrl;
    }

    const newPost = {
      id: Date.now().toString(36),
      title: title.trim(),
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      category: category,
      author: author,
      imageUrl: processedImageUrl,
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
      readingTime: Math.ceil(content.replace(/<[^>]*>/g, ' ').split(/\s+/).length / 200)
    };

    const posts = loadPosts();

    if (action === 'publish') {
      const existing = posts.findIndex(p => p.slug === newPost.slug && p.status === 'published');
      if (existing !== -1) {
        posts[existing] = { ...posts[existing], ...newPost, updatedAt: new Date().toISOString() };
      } else {
        posts.unshift(newPost);
      }
    } else {
      posts.unshift({ ...newPost, status: 'draft' });
    }

    if (!savePosts(posts)) {
      return res.status(500).json({
        success: false,
        message: 'Failed to save post'
      });
    }

    if (action === 'publish') {
      generatePostHTML(newPost);
      updateBlogListing(newPost);
    }

    console.log(`✅ ${action === 'publish' ? 'Published' : 'Saved draft'}: ${newPost.slug}.html`);

    res.json({
      success: true,
      message: action === 'publish' ? 'Post published successfully' : 'Draft saved successfully',
      url: `${newPost.slug}.html`,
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

// ---- 4. GET ALL POSTS ----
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

// ---- 5. GET SINGLE POST ----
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

// ---- 6. TEST ENDPOINT ----
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString(),
    domain: DOMAIN
  });
});

// ============================================
// GENERATE HTML FOR BLOG POST - Save to public_html
// ============================================
function generatePostHTML(post) {
  try {
    let authorImg = '/img/kevo.jpeg';
    if (post.author === 'Lameck Bosire') authorImg = '/img/Lameck.png';
    if (post.author === 'Sarah Akinyi') authorImg = '/img/1.jpg';

    const authorBio = post.author === 'Lameck Bosire' ?
      'Lameck is a Lead Software Engineer specializing in IT and AI.' :
      post.author === 'Sarah Akinyi' ?
        'Sarah is a Finance Director with deep understanding of financial strategy.' :
        'Kevin is a seasoned executive and consultant with extensive experience.';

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
    <meta property="og:url" content="${DOMAIN}/${post.slug}.html">
    <meta property="og:type" content="article">
    <link rel="canonical" href="${DOMAIN}/${post.slug}.html">
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/blog.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "${DOMAIN}/${post.slug}.html"
      },
      "headline": "${post.title}",
      "description": "${post.metaDescription || post.title}",
      "image": "${post.imageUrl}",  
      "author": {
        "@type": "Person",
        "name": "${post.author}"
      },  
      "publisher": {
        "@type": "Organization",
        "name": "Imeka Ltd",
        "logo": {
          "@type": "ImageObject",
          "url": "${DOMAIN}/img/logo.png"
        }
      },
      "datePublished": "${post.publishedAt || new Date().toISOString()}",
      "dateModified": "${post.updatedAt || post.publishedAt || new Date().toISOString()}"
    }
    </script>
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

    <section class="blog-post-header" style="background: linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${post.imageUrl}') no-repeat center center; background-size: cover; color: white; padding: 80px 0 60px; text-align: center;">
        <div class="container">
            <div class="breadcrumb">
                <a href="/index.html" style="color: white;">Home</a> / 
                <a href="/blog.html" style="color: white;">Insights</a> / 
                <span style="color: #D4A843;">${post.category}</span>
            </div>
            <h1 style="font-size: 2.5rem; margin-bottom: 20px;">${post.title}</h1>
            <div class="blog-meta" style="display: flex; justify-content: center; align-items: center; gap: 20px; flex-wrap: wrap; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.2);">
                <div class="author" style="display: flex; align-items: center; gap: 12px;">
                    <img src="${authorImg}" alt="${post.author}" style="width: 50px; height: 50px; border-radius: 50%; border: 2px solid #D4A843;">
                    <div>
                        <span style="font-weight: bold;">By ${post.author}</span>
                        <span style="display: block; opacity: 0.7;">${post.date}</span>
                    </div>
                </div>
                <div>
                    <span style="margin-right: 10px;">Share:</span>
                    <a href="https://www.facebook.com/sharer/sharer.php?u=${DOMAIN}/${post.slug}.html" target="_blank" style="color: white; margin: 0 8px;"><i class="fab fa-facebook-f"></i></a>
                    <a href="https://twitter.com/intent/tweet?url=${DOMAIN}/${post.slug}.html&text=${post.title}" target="_blank" style="color: white; margin: 0 8px;"><i class="fab fa-twitter"></i></a>
                    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${DOMAIN}/${post.slug}.html" target="_blank" style="color: white; margin: 0 8px;"><i class="fab fa-linkedin-in"></i></a>
                    <a href="https://wa.me/?text=${DOMAIN}/${post.slug}.html" target="_blank" style="color: white; margin: 0 8px;"><i class="fab fa-whatsapp"></i></a>
                </div>
            </div>
        </div>
    </section>

    <article class="blog-post-content" style="max-width: 1200px; margin: 0 auto; padding: 40px 20px;">
        <div class="container">
            <div class="content-wrapper" style="display: grid; grid-template-columns: 2fr 1fr; gap: 40px;">
                <div class="main-content">
                    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="${post.title}" style="width: 100%; border-radius: 12px; margin-bottom: 30px;">` : ''}
                    <div class="content">
                        ${post.content}
                    </div>
                </div>
                <aside class="sidebar">
                    <div class="sidebar-widget" style="background: #f8f9fa; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
                        <h3 style="margin-bottom: 16px;">About the Author</h3>
                        <div class="author-bio" style="text-align: center;">
                            <img src="${authorImg}" alt="${post.author}" style="width: 80px; height: 80px; border-radius: 50%; margin-bottom: 12px; border: 3px solid #D4A843;">
                            <h4>${post.author}</h4>
                            <p style="color: #666; font-size: 0.9rem; line-height: 1.6;">${authorBio}</p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    </article>

    <footer class="footer" style="background: #0A2463; color: white; padding: 40px 0;">
        <div class="container">
            <div class="footer-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 30px;">
                <div class="footer-col">
                    <img src="/img/favicon.svg" alt="Imeka Consult Ltd" width="150" height="40" style="filter: brightness(10);">
                    <p style="margin-top: 10px; opacity: 0.7;">Providing expert financial solutions to Kenyan & Rwandan businesses.</p>
                </div>
                <div class="footer-col">
                    <h3>Quick Links</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li><a href="/index.html" style="color: white; opacity: 0.7; text-decoration: none;">Home</a></li>
                        <li><a href="/blog.html" style="color: white; opacity: 0.7; text-decoration: none;">Insights</a></li>
                        <li><a href="/index.html#contact" style="color: white; opacity: 0.7; text-decoration: none;">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h3>Contact</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li style="opacity: 0.7;">📞 +254 705 544 528</li>
                        <li style="opacity: 0.7;">✉️ info@imeka1.com</li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom" style="text-align: center; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); margin-top: 20px; opacity: 0.7;">
                <p>&copy; 2025 Imeka Consult Ltd. All rights reserved.</p>
            </div>
        </div>
    </footer>
    <script src="/js/main.js"></script>
</body>
</html>`;

    // Save to public_html directory
    const publicHtmlPath = path.join(__dirname, '../public_html', `${post.slug}.html`);
    fs.writeFileSync(publicHtmlPath, template);
    console.log(`✅ Generated: ../public_html/${post.slug}.html`);

  } catch (error) {
    console.error('Error generating post HTML:', error);
  }
}

// ============================================
// UPDATE BLOG LISTING - Update public_html/blog.html
// ============================================
function updateBlogListing(post) {
  try {
    const blogHtmlPath = path.join(__dirname, '../public_html/blog.html');
    if (!fs.existsSync(blogHtmlPath)) return;

    let blogHtml = fs.readFileSync(blogHtmlPath, 'utf8');

    const newCard = `
          <article class="blog-post" data-category="${post.category.toLowerCase()}">
            <div class="blog-image">
              <img src="${post.imageUrl}" alt="${post.title}">
              <div class="blog-date">${post.date}</div>
            </div>
            <div class="blog-content">
              <h2><a href="${post.slug}.html">${post.title}</a></h2>
              <p>${post.metaDescription || 'New insights for businesses in Kenya and Rwanda.'}</p>
              <a href="${post.slug}.html" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
            </div>
          </article>
          <!-- NEW POST INJECTION POINT -->`;

    if (blogHtml.includes('<!-- NEW POST INJECTION POINT -->')) {
      blogHtml = blogHtml.replace('<!-- NEW POST INJECTION POINT -->', newCard);
    } else if (blogHtml.includes('<div class="blog-page active" data-page="1">')) {
      blogHtml = blogHtml.replace('<div class="blog-page active" data-page="1">', '<div class="blog-page active" data-page="1">' + newCard);
    }

    fs.writeFileSync(blogHtmlPath, blogHtml);
    console.log(`✅ Updated blog.html with: ${post.slug}.html`);

  } catch (error) {
    console.error('Error updating blog listing:', error);
  }
}

// ============================================
// SERVE PAGES - Now serving from public_html
// ============================================

// Admin route
app.get('/admin', (req, res) => {
  const adminPath = path.join(__dirname, '../public_html/admin.html');
  if (fs.existsSync(adminPath)) {
    res.sendFile(adminPath);
  } else {
    res.send(`<h1>📝 Admin Panel</h1><p>Create admin.html in public_html</p>`);
  }
});

// Home page
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, '../public_html/index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send(`<h1>🏢 Imeka Consult</h1><p>Welcome!</p>`);
  }
});

// Blog page
app.get('/blog', (req, res) => {
  const blogPath = path.join(__dirname, '../public_html/blog.html');
  if (fs.existsSync(blogPath)) {
    res.sendFile(blogPath);
  } else {
    res.redirect('/blog.html');
  }
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Imeka Blog Studio`);
  console.log('═'.repeat(50));
  console.log(`📍 Server:   ${DOMAIN}`);
  console.log(`✍️  Admin:    ${DOMAIN}/admin`);
  console.log(`📖 Blog:     ${DOMAIN}/blog`);
  console.log(`📁 Uploads:  ${DOMAIN}/uploads`);
  console.log(`📊 API:      ${DOMAIN}/api/posts`);
  console.log(`🧪 Test:     ${DOMAIN}/api/test`);
  console.log('═'.repeat(50));

  const posts = loadPosts();
  const published = posts.filter(p => p.status === 'published');
  console.log(`📄 Published posts: ${published.length}`);
  console.log(`📝 Draft posts: ${posts.length - published.length}`);
  console.log('═'.repeat(50) + '\n');
});