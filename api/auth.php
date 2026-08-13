<?php
session_start();
header('Content-Type: application/json');

// Get action from POST body or GET parameter
$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) $input = [];

$action = '';
if (isset($input['action'])) {
    $action = $input['action'];
} elseif (isset($_GET['action'])) {
    $action = $_GET['action'];
} elseif (isset($_POST['action'])) {
    $action = $_POST['action'];
}

// Authorized users
$validUsers = array(
    'Lameck' => 'Lame3064?',
    'Kevin'  => 'Lame3064?'
);

if ($action === 'login') {
    $username = isset($input['username']) ? $input['username'] : '';
    $password = isset($input['password']) ? $input['password'] : '';
    
    if (isset($validUsers[$username]) && $validUsers[$username] === $password) {
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_user'] = $username;
        echo json_encode(array('success' => true, 'user' => $username));
    } else {
        http_response_code(401);
        echo json_encode(array('success' => false, 'message' => 'Invalid username or password'));
    }
    exit;
}

if ($action === 'check') {
    if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
        echo json_encode(array('success' => true, 'user' => $_SESSION['admin_user']));
    } else {
        echo json_encode(array('success' => false));
    }
    exit;
}

if ($action === 'logout') {
    session_destroy();
    echo json_encode(array('success' => true));
    exit;
}

echo json_encode(array('success' => false, 'message' => 'Invalid action'));
?>
