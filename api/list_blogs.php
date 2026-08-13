<?php
header('Content-Type: application/json');

$allFiles = glob('../*.html');
$blogs = [];

foreach ($allFiles as $file) {
    $basename = basename($file);
    if ($basename === 'index.html' || $basename === 'blog.html' || $basename === 'admin.html') {
        continue;
    }

    $content = file_get_contents($file);
    $title = $basename;
    
    // Try to extract title
    if (preg_match('/<title>(.*?)(?: \| Imeka Ltd)?<\/title>/', $content, $matches)) {
        $title = trim(str_replace('| Imeka Ltd', '', $matches[1]));
    } elseif (preg_match('/<h1>(.*?)<\/h1>/', $content, $matches)) {
        $title = $matches[1];
    }

    $blogs[] = [
        'slug' => str_replace('.html', '', $basename),
        'title' => html_entity_decode($title)
    ];
}

echo json_encode(['success' => true, 'blogs' => $blogs]);
?>
