<?php
header('Content-Type: application/json');

$slug = $_GET['slug'] ?? '';
if (empty($slug)) {
    echo json_encode(['success' => false, 'message' => 'Slug is required']);
    exit;
}

$filePath = '../' . basename($slug) . '.html';
if (!file_exists($filePath)) {
    echo json_encode(['success' => false, 'message' => 'Blog file not found']);
    exit;
}

$content = file_get_contents($filePath);
$data = [
    'slug' => $slug,
    'title' => '',
    'category' => '',
    'author' => '',
    'date' => '',
    'imageUrl' => '',
    'metaDescription' => '',
    'seoKeywords' => '',
    'body' => ''
];

// Title
if (preg_match('/<h1>(.*?)<\/h1>/', $content, $m)) $data['title'] = trim($m[1]);

// Category
if (preg_match('/<div class="breadcrumb">.*?<span>(.*?)<\/span>/s', $content, $m)) $data['category'] = trim($m[1]);

// Author
if (preg_match('/<span>By (.*?)<\/span>/', $content, $m)) $data['author'] = trim($m[1]);

// Date
if (preg_match('/<span>By .*?<\/span>\s*<span>(.*?)<\/span>/s', $content, $m)) $data['date'] = trim($m[1]);

// Image URL (background image in new template, or img tag in old)
if (preg_match('/url\(\'(.*?)\'\)/', $content, $m)) {
    $data['imageUrl'] = $m[1];
} elseif (preg_match('/<img src="(.*?)" class="featured-image"/', $content, $m)) {
    $data['imageUrl'] = $m[1];
}

// Meta Description
if (preg_match('/<meta name="description" content="(.*?)">/', $content, $m)) $data['metaDescription'] = trim($m[1]);

// SEO Keywords
if (preg_match('/<meta name="keywords" content="(.*?)">/', $content, $m)) $data['seoKeywords'] = trim($m[1]);

// Body Content
// Try to extract content between <div class="content"> and </div> <aside
if (preg_match('/<div class="content">(.*?)<\/div>\s*<aside class="sidebar">/s', $content, $m)) {
    $data['body'] = trim($m[1]);
} elseif (preg_match('/<div class="content">(.*?)<\/div>\s*<\/div>\s*<\/article>/s', $content, $m)) {
    // Fallback if no sidebar
    $data['body'] = trim($m[1]);
}

echo json_encode(['success' => true, 'blog' => $data]);
?>
