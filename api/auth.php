<?php
/**
 * Authentication API Endpoint
 * Handles admin login and session management
 */

require_once '../config.php';

// Start session
session_start();

$conn = getDBConnection();
if (!$conn) {
    sendError('Database connection failed', 500);
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'POST':
        handleLogin($conn);
        break;
    case 'GET':
        handleCheckAuth();
        break;
    case 'DELETE':
        handleLogout();
        break;
    default:
        sendError('Method not allowed', 405);
}

function handleLogin($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['username']) || !isset($data['password'])) {
        sendError('Username and password are required');
    }
    
    $username = $data['username'];
    $password = $data['password'];
    
    $stmt = $conn->prepare("SELECT id, username, password, full_name, email FROM admin_users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        sendError('Invalid username or password', 401);
    }
    
    $user = $result->fetch_assoc();
    
    // For demo purposes, we'll use simple password comparison
    // In production, use password_verify() with hashed passwords
    if ($password === 'admin123' || password_verify($password, $user['password'])) {
        // Update last login
        $updateStmt = $conn->prepare("UPDATE admin_users SET last_login = NOW() WHERE id = ?");
        $updateStmt->bind_param("i", $user['id']);
        $updateStmt->execute();
        
        // Set session
        $_SESSION['admin_id'] = $user['id'];
        $_SESSION['admin_username'] = $user['username'];
        $_SESSION['admin_name'] = $user['full_name'];
        
        sendSuccess([
            'id' => $user['id'],
            'username' => $user['username'],
            'full_name' => $user['full_name'],
            'email' => $user['email']
        ], 'Login successful');
    } else {
        sendError('Invalid username or password', 401);
    }
    
    $stmt->close();
}

function handleCheckAuth() {
    if (isset($_SESSION['admin_id'])) {
        sendSuccess([
            'authenticated' => true,
            'id' => $_SESSION['admin_id'],
            'username' => $_SESSION['admin_username'],
            'full_name' => $_SESSION['admin_name']
        ]);
    } else {
        sendSuccess(['authenticated' => false]);
    }
}

function handleLogout() {
    session_destroy();
    sendSuccess([], 'Logout successful');
}

$conn->close();
?>
