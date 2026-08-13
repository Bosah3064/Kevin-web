<?php
header('Content-Type: application/json');

// Configuration
$uploadDir = '../uploads/posts/';
$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$maxSize = 5 * 1024 * 1024; // 5MB

// Create directory if it doesn't exist
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Check if file was uploaded
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode([
        'success' => false,
        'error' => 'No image uploaded or upload error occurred. Error code: ' . ($_FILES['image']['error'] ?? 'Unknown')
    ]);
    exit;
}

$file = $_FILES['image'];

// Validate file size
if ($file['size'] > $maxSize) {
    echo json_encode([
        'success' => false,
        'error' => 'File exceeds maximum size of 5MB'
    ]);
    exit;
}

// Validate file type
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes)) {
    echo json_encode([
        'success' => false,
        'error' => 'Invalid file type. Only JPG, PNG, GIF, and WEBP are allowed.'
    ]);
    exit;
}

// Generate unique filename
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'post-' . time() . '-' . uniqid() . '.' . $extension;
$destination = $uploadDir . $filename;

// Move uploaded file
if (move_uploaded_file($file['tmp_name'], $destination)) {
    $imageUrl = '/uploads/posts/' . $filename;
    
    echo json_encode([
        'success' => true,
        'url' => $imageUrl,
        'filename' => $filename
    ]);
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Failed to save uploaded file'
    ]);
}
?>
