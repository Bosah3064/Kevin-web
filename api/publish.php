<?php
header('Content-Type: application/json');

// Read JSON payload
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
    exit;
}

$title = $data['title'] ?? '';
$slug = $data['slug'] ?? '';
$category = $data['category'] ?? '';
$author = $data['author'] ?? '';
$imageUrl = $data['imageUrl'] ?? 'img/tax-tips.jpg';
$content = $data['content'] ?? '';
$date = $data['date'] ?? date('M j, Y');
$metaDescription = $data['metaDescription'] ?? $title;
$seoKeywords = $data['seoKeywords'] ?? 'finance, audit, Kenya, Rwanda, business';
$isUpdate = isset($data['isUpdate']) && $data['isUpdate'] === true;

if (empty($title) || empty($slug) || empty($content)) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

$fileName = $slug . '.html';
$filePath = '../' . $fileName;

// Author config
$authorImg = 'img/kevo.jpeg';
if ($author === 'Lameck Bosire') $authorImg = 'img/Lameck.png';
if ($author === 'Sarah Akinyi') $authorImg = 'img/1.jpg';

$authorBio = 'Kevin is a seasoned executive and consultant with extensive experience in leading technical teams and delivering innovative business solutions across Kenya and Rwanda.';
if ($author === 'Lameck Bosire') {
    $authorBio = 'Lameck is a Lead Software Engineer specializing in IT and AI, dedicated to building robust and intelligent digital solutions for modern businesses.';
} elseif ($author === 'Sarah Akinyi') {
    $authorBio = 'Sarah is a Finance Director with a deep understanding of financial strategy, growth, and regulatory compliance in the East African market.';
}

// --- DYNAMIC CATEGORY COUNTS ---
$countsFile = 'category_counts.json';
$counts = [
    "Tax Planning" => 12,
    "Audit & Compliance" => 8,
    "Business Growth" => 15,
    "Financial Management" => 10,
    "Digital Transformation" => 8
];

if (file_exists($countsFile)) {
    $counts = json_decode(file_get_contents($countsFile), true);
}

if (!$isUpdate) {
    // Increment current category only for new posts
    if (isset($counts[$category])) {
        $counts[$category]++;
    } else {
        $counts[$category] = 1;
    }
    // Save back
    file_put_contents($countsFile, json_encode($counts, JSON_PRETTY_PRINT));
}

$c_tax = $counts["Tax Planning"] ?? 12;
$c_audit = $counts["Audit & Compliance"] ?? 8;
$c_growth = $counts["Business Growth"] ?? 15;
$c_finance = $counts["Financial Management"] ?? 10;
$c_digital = $counts["Digital Transformation"] ?? 8;
// -----------------------------

// 1. Generate new blog post HTML using Safaricom Theme styling
$htmlTemplate = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary SEO -->
  <title>{$title} | Imeka Ltd</title>
  <meta name="description" content="{$metaDescription}">
  <meta name="keywords" content="{$seoKeywords}">
  <meta name="author" content="{$author}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="{$title} | Imeka Ltd">
  <meta property="og:description" content="{$metaDescription}">
  <meta property="og:image" content="https://imeka1.com/{$imageUrl}">
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{$title}">
  <meta name="twitter:description" content="{$metaDescription}">
  <meta name="twitter:image" content="https://imeka1.com/{$imageUrl}">

  <!-- Favicon -->
  <link rel="apple-touch-icon" sizes="180x180" href="img/apple-touch-icon.png">
  <link rel="icon" type="image/png" sizes="32x32" href="img/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="img/favicon-16x16.png">

  <!-- Styles -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/blog.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <style>
    .blog-post-header {
        background: linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('{$imageUrl}') no-repeat center center;
        background-size: cover;
        color: var(--background);
        padding: 80px 0 60px;
        text-align: center;
        position: relative;
    }

    .blog-post-header h1 {
        font-size: 2.5rem;
        margin-bottom: 20px;
        text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
    }

    .breadcrumb {
        margin-bottom: 30px;
        font-size: 0.9rem;
    }

    .breadcrumb a {
        color: var(--background);
        text-decoration: none;
    }

    .breadcrumb a:hover {
        color: var(--secondary);
    }

    .breadcrumb span {
        color: var(--text-lighter);
    }

    .blog-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 30px;
        padding: 20px 0;
        border-top: 1px solid rgba(255, 255, 255, 0.2);
    }

    .author {
        display: flex;
        align-items: center;
    }

    .author img {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        margin-right: 15px;
        object-fit: cover;
        border: 2px solid var(--secondary);
    }

    .author span {
        display: block;
        text-align: left;
    }

    .author span:first-child {
        font-weight: bold;
        color: var(--background);
    }

    .author span:last-child {
        color: var(--text-lighter);
        font-size: 0.9rem;
    }

    .share-buttons {
        display: flex;
        align-items: center;
    }

    .share-buttons span {
        margin-right: 10px;
        color: var(--text-lighter);
    }

    .share-buttons a {
        color: var(--background);
        margin-left: 15px;
        font-size: 1.2rem;
        transition: var(--transition);
    }

    .share-buttons a:hover {
        color: var(--secondary);
        transform: translateY(-2px);
    }

    @media (max-width: 768px) {
        .blog-meta {
            flex-direction: column;
            gap: 20px;
        }

        .share-buttons {
            margin-top: 15px;
        }

        .blog-post-header h1 {
            font-size: 2rem;
        }
    }
  </style>
</head>
<body>
  <header class="header">
    <div class="container">
      <div class="logo-container">
        <a href="index.html" class="logo"><img src="img/favicon.svg" alt="Imeka Ltd" width="150" height="40"></a>
      </div>
      <nav class="main-nav">
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="index.html#about">About</a></li>
          <li><a href="index.html#services">Services</a></li>
          <li><a href="index.html#industries">Industries</a></li>
          <li><a href="blog.html">Insights</a></li>
          <li><a href="index.html#contact" class="cta-nav">Contact</a></li>
        </ul>
      </nav>
      <button class="mobile-toggle" aria-label="Toggle navigation">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>

  <section class="blog-post-header">
      <div class="container">
          <div class="breadcrumb">
              <a href="index.html">Home</a> / <a href="blog.html">Insights</a> / <span>{$category}</span>
          </div>
          <h1>{$title}</h1>
          <div class="blog-meta">
              <div class="author">
                  <img src="{$authorImg}" alt="Author">
                  <div>
                      <span>By {$author}</span>
                      <span>{$date}</span>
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
  </section>

  <article class="blog-post-content">
      <div class="container">
          <div class="content">
              {$content}
          </div>

          <aside class="sidebar">
              <div class="sidebar-widget">
                  <h3>About the Author</h3>
                  <div class="author-bio">
                      <img src="{$authorImg}" alt="Author">
                      <h4>{$author}</h4>
                      <p>{$authorBio}</p>
                  </div>
              </div>

              <div class="sidebar-widget">
                  <h3>Categories</h3>
                  <ul>
                      <li><a href="blog.html">Tax Planning <span>({$c_tax})</span></a></li>
                      <li><a href="blog.html">Audit & Compliance <span>({$c_audit})</span></a></li>
                      <li><a href="blog.html">Business Growth <span>({$c_growth})</span></a></li>
                      <li><a href="blog.html">Financial Management <span>({$c_finance})</span></a></li>
                      <li><a href="blog.html">Digital Transformation <span>({$c_digital})</span></a></li>
                  </ul>
              </div>

              <div class="sidebar-widget">
                  <h3>Popular Articles</h3>
                  <div class="popular-articles">
                      <article>
                          <img src="img/1.jpg" alt="Audit Readiness">
                          <div>
                              <h4><a href="audit-checklist.html">Complete Audit Readiness Checklist</a></h4>
                              <span>Apr 10, 2025</span>
                          </div>
                      </article>
                      <article>
                          <img src="img/5.jpg" alt="Business Growth">
                          <div>
                              <h4><a href="tax-tips-kenya.html">5 Strategies to Accelerate Business Growth</a></h4>
                              <span>Mar 28, 2025</span>
                          </div>
                      </article>
                      <article>
                          <img src="img/tax-compliance-icon2.png" alt="Tax Compliance">
                          <div>
                              <h4><a href="tax-compliance-importance.html">Why Tax Compliance is Crucial for Business Success</a></h4>
                              <span>Mar 5, 2025</span>
                          </div>
                      </article>
                  </div>
              </div>

              <div class="sidebar-widget cta-widget">
                  <h3>Need Expert Advice?</h3>
                  <p>Our experts are ready to help you optimize your business strategy and ensure compliance.</p>
                  <a href="index.html#contact" class="btn btn-primary">Get Consultation</a>
              </div>
          </aside>
      </div>
  </article>

  <!-- Newsletter Section -->
  <section class="newsletter" style="background: linear-gradient(135deg, var(--blue-900), var(--blue-700)); padding: 60px 0; color: white; text-align: center; border-radius: 12px; margin: 40px auto; max-width: 1200px; box-shadow: 0 10px 30px rgba(10, 36, 99, 0.15);">
    <div class="container">
        <div class="newsletter-content" style="max-width: 700px; margin: 0 auto;">
            <div class="newsletter-icon" style="font-size: 3rem; margin-bottom: 20px; color: var(--green-500); animation: float 3s ease-in-out infinite;">
                <i class="fas fa-envelope-open-text"></i>
            </div>
            <h2 style="font-size: 2.2rem; margin-bottom: 15px; font-weight: 700;">Stay Updated with Our Insights</h2>
            <p style="font-size: 1.1rem; opacity: 0.9; margin-bottom: 30px; line-height: 1.6;">Join 5,000+ business leaders in Kenya and Rwanda. Subscribe to our newsletter for the latest updates on tax regulations, financial strategies, and business growth tips.</p>
            
            <form class="newsletter-form" style="display: flex; gap: 10px; justify-content: center; max-width: 500px; margin: 0 auto;" onsubmit="event.preventDefault(); alert('Thanks for subscribing!'); this.reset();">
                <input type="email" placeholder="Enter your business email" required style="flex: 1; padding: 15px 20px; border-radius: 8px; border: 2px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: white; outline: none; font-size: 1rem; transition: 0.3s;" onfocus="this.style.borderColor='var(--green-500)'; this.style.background='rgba(255,255,255,0.2)';" onblur="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.background='rgba(255,255,255,0.1)';">
                <button type="submit" class="btn btn-primary" style="padding: 15px 30px; border-radius: 8px; font-size: 1rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; background: var(--green-500); color: white; border: none; cursor: pointer; transition: 0.3s;" onmouseover="this.style.background='var(--green-600)'; this.style.transform='translateY(-2px)';" onmouseout="this.style.background='var(--green-500)'; this.style.transform='translateY(0)';">Subscribe</button>
            </form>
            <p style="font-size: 0.8rem; opacity: 0.6; margin-top: 15px;"><i class="fas fa-lock"></i> We respect your privacy. Unsubscribe at any time.</p>
        </div>
    </div>
</section>

  <!-- Footer -->
  <footer class="footer">
      <div class="container">
          <div class="footer-grid">
              <div class="footer-col">
                  <img src="img/favicon.svg" alt="Imeka Ltd" width="150" height="40">
                  <p>Providing expert financial and technical solutions to Kenyan and Rwandan businesses for over a decade.</p>
                  <div class="social-links">
                      <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                      <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                      <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                      <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                  </div>
              </div>
              <div class="footer-col">
                  <h3>Quick Links</h3>
                  <ul>
                      <li><a href="index.html">Home</a></li>
                      <li><a href="index.html#about">About Us</a></li>
                      <li><a href="index.html#services">Services</a></li>
                      <li><a href="index.html#industries">Industries</a></li>
                      <li><a href="blog.html">Insights</a></li>
                      <li><a href="index.html#contact">Contact</a></li>
                  </ul>
              </div>
              <div class="footer-col">
                  <h3>Services</h3>
                  <ul>
                      <li><a href="index.html#services">Tax Planning</a></li>
                      <li><a href="index.html#services">Audit Services</a></li>
                      <li><a href="index.html#services">Accounting</a></li>
                      <li><a href="index.html#services">Business Consulting</a></li>
                      <li><a href="index.html#services">Financial Planning</a></li>
                      <li><a href="index.html#services">IT Consulting</a></li>
                  </ul>
              </div>
          </div>
          <div class="footer-bottom">
              <p>&copy; 2025 Imeka Ltd. All rights reserved.</p>
          </div>
      </div>
  </footer>

  <script src="js/main.js"></script>
</body>
</html>
HTML;

if (file_put_contents($filePath, $htmlTemplate) === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to write HTML file. Check permissions.']);
    exit;
}

    // 2. Update blog.html for both new and updated posts
    $blogHtmlPath = '../blog.html';
    if (file_exists($blogHtmlPath)) {
        $blogHtml = file_get_contents($blogHtmlPath);
        
        $newCard = <<<HTML
          <article class="blog-post" data-category="{$category}">
            <div class="blog-image">
              <img src="{$imageUrl}" alt="{$title}">
              <div class="blog-date">{$date}</div>
            </div>
            <div class="blog-content">
              <h2><a href="{$fileName}">{$title}</a></h2>
              <p>{$metaDescription}</p>
              <a href="{$fileName}" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
            </div>
          </article>
HTML;

        if ($isUpdate) {
            // Find and replace the existing article block for this post
            $pattern = '/<article class="blog-post"[^>]*>.*?<a href="' . preg_quote($fileName, '/') . '".*?<\/article>/s';
            if (preg_match($pattern, $blogHtml)) {
                $blogHtml = preg_replace($pattern, $newCard, $blogHtml);
            }
        } else {
            // It's a new post, inject it at the top
            $newCard .= "\n          <!-- NEW POST INJECTION POINT -->";
            if (strpos($blogHtml, '<!-- NEW POST INJECTION POINT -->') !== false) {
                $blogHtml = str_replace('<!-- NEW POST INJECTION POINT -->', $newCard, $blogHtml);
            } elseif (strpos($blogHtml, '<div class="blog-page active" data-page="1">') !== false) {
                $blogHtml = str_replace('<div class="blog-page active" data-page="1">', '<div class="blog-page active" data-page="1">' . "\n" . $newCard, $blogHtml);
            }
        }

        $blogHtml = str_replace(['{$c_tax}', '{$c_audit}', '{$c_growth}', '{$c_finance}', '{$c_digital}'], [$c_tax, $c_audit, $c_growth, $c_finance, $c_digital], $blogHtml);

        file_put_contents($blogHtmlPath, $blogHtml);
    }

// --- MASS UPDATE ALL EXISTING HTML FILES ---
$allFiles = glob('../*.html');
foreach ($allFiles as $file) {
    if (basename($file) === 'index.html' || basename($file) === 'blog.html' || basename($file) === 'admin.html') {
        continue;
    }
    
    // Only update if it's not the file we just created
    if (basename($file) !== $fileName) {
        $content = file_get_contents($file);
        
        // Regex to match the exact list items and update the counts
        $content = preg_replace('/<li><a href="blog\.html">Tax Planning <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Tax Planning <span>('.$c_tax.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="blog\.html">Audit & Compliance <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Audit & Compliance <span>('.$c_audit.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="blog\.html">Business Growth <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Business Growth <span>('.$c_growth.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="blog\.html">Financial Management <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Financial Management <span>('.$c_finance.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="blog\.html">Digital Transformation <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Digital Transformation <span>('.$c_digital.')</span></a></li>', $content);
        
        // Also support the legacy href="#" just in case
        $content = preg_replace('/<li><a href="#">Tax Planning <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Tax Planning <span>('.$c_tax.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="#">Audit & Compliance <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Audit & Compliance <span>('.$c_audit.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="#">Business Growth <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Business Growth <span>('.$c_growth.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="#">Financial Management <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Financial Management <span>('.$c_finance.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="#">Digital Transformation <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Digital Transformation <span>('.$c_digital.')</span></a></li>', $content);

        // Also update Industry Insights which some old blogs have
        $content = preg_replace('/<li><a href="blog\.html">Industry Insights <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Digital Transformation <span>('.$c_digital.')</span></a></li>', $content);
        $content = preg_replace('/<li><a href="#">Industry Insights <span>\(\d+\)<\/span><\/a><\/li>/', '<li><a href="blog.html">Digital Transformation <span>('.$c_digital.')</span></a></li>', $content);

        file_put_contents($file, $content);
    }
}
// -------------------------------------------

echo json_encode(['success' => true, 'message' => 'Blog published successfully!', 'url' => $fileName]);
?>
