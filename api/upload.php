<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Resolve the upload directory using realpath to get absolute path
// This avoids open_basedir issues with ".." in paths
$parentDir = realpath(__DIR__ . '/..');
if (!$parentDir) {
    // Fallback: try document root
    $parentDir = $_SERVER['DOCUMENT_ROOT'];
}

$uploadDir = $parentDir . '/uploads/posts/';

$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$maxSize = 5 * 1024 * 1024; // 5MB

// Create directory if it doesn't exist
if (!file_exists($uploadDir)) {
    if (!@mkdir($uploadDir, 0777, true)) {
        echo json_encode([
            'success' => false,
            'error' => 'Failed to create directory: ' . $uploadDir
        ]);
        exit;
    }
}

// Ensure permissions are correct (try 0777 for maximum compatibility)
@chmod($parentDir . '/uploads/', 0777);
@chmod($uploadDir, 0777);

// Verify directory is writable
if (!is_writable($uploadDir)) {
    echo json_encode([
        'success' => false,
        'error' => 'Directory not writable: ' . $uploadDir . ' — Set uploads/posts/ to 777 via File Manager'
    ]);
    exit;
}

// Check if file was uploaded
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE => 'File exceeds server upload limit',
        UPLOAD_ERR_FORM_SIZE => 'File exceeds form upload limit',
        UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
        UPLOAD_ERR_NO_FILE => 'No file was uploaded',
        UPLOAD_ERR_NO_TMP_DIR => 'Server missing temp folder',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
    ];
    $code = $_FILES['image']['error'] ?? -1;
    $msg = $errorMessages[$code] ?? 'Unknown upload error (code: ' . $code . ')';
    echo json_encode([
        'success' => false,
        'error' => $msg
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
        'error' => 'Invalid file type (' . $mimeType . '). Only JPG, PNG, GIF, and WEBP are allowed.'
    ]);
    exit;
}

// Generate unique filename
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$filename = 'post-' . time() . '-' . uniqid() . '.' . $extension;
$destination = $uploadDir . $filename;

// Try move_uploaded_file first, then fallback to copy
$saved = @move_uploaded_file($file['tmp_name'], $destination);

if (!$saved) {
    // Fallback: try copy (works when move fails due to partition/permission issues)
    $saved = @copy($file['tmp_name'], $destination);
    if ($saved) {
        @unlink($file['tmp_name']); // Clean up temp file
    }
}

if ($saved) {
    // Make the file readable
    @chmod($destination, 0644);
    
    // Return relative URL (publish.php prepends the domain)
    $imageUrl = 'uploads/posts/' . $filename;
    
    echo json_encode([
        'success' => true,
        'url' => $imageUrl,
        'filename' => $filename
    ]);
} else {
    // Provide diagnostic info to help debug
    echo json_encode([
        'success' => false,
        'error' => 'Failed to save file.',
        'debug' => [
            'upload_dir' => $uploadDir,
            'dir_exists' => file_exists($uploadDir),
            'dir_writable' => is_writable($uploadDir),
            'tmp_file' => $file['tmp_name'],
            'tmp_exists' => file_exists($file['tmp_name']),
            'destination' => $destination
        ]
    ]);
}
?>
