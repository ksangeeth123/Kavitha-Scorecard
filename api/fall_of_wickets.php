<?php
/**
 * Fall of Wickets API Endpoint
 * Handles CRUD operations for fall of wickets data
 */

require_once '../config.php';

$conn = getDBConnection();
if (!$conn) {
    sendError('Database connection failed', 500);
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($conn);
        break;
    case 'POST':
        handlePost($conn);
        break;
    case 'PUT':
        handlePut($conn);
        break;
    case 'DELETE':
        handleDelete($conn);
        break;
    default:
        sendError('Method not allowed', 405);
}

function handleGet($conn) {
    $matchId = isset($_GET['match_id']) ? intval($_GET['match_id']) : null;
    $team = isset($_GET['team']) ? $_GET['team'] : null;
    
    if (!$matchId) {
        // Get latest match ID
        $result = $conn->query("SELECT id FROM matches WHERE match_status IN ('live', 'upcoming') ORDER BY match_date DESC LIMIT 1");
        if ($result->num_rows > 0) {
            $row = $result->fetch_assoc();
            $matchId = $row['id'];
        } else {
            sendError('No active match found', 404);
        }
    }
    
    if ($team) {
        $stmt = $conn->prepare("SELECT * FROM fall_of_wickets WHERE match_id = ? AND team = ? ORDER BY wicket_number ASC");
        $stmt->bind_param("is", $matchId, $team);
    } else {
        $stmt = $conn->prepare("SELECT * FROM fall_of_wickets WHERE match_id = ? ORDER BY team, wicket_number ASC");
        $stmt->bind_param("i", $matchId);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $wickets = [];
    while ($row = $result->fetch_assoc()) {
        $wickets[] = $row;
    }
    
    sendSuccess($wickets);
    $stmt->close();
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        sendError('Invalid JSON data');
    }
    
    // Validate required fields
    $required = ['match_id', 'team', 'batsman_name', 'runs_at_fall', 'overs_at_fall', 'wicket_number'];
    foreach ($required as $field) {
        if (!isset($data[$field])) {
            sendError("Missing required field: $field");
        }
    }
    
    $stmt = $conn->prepare("INSERT INTO fall_of_wickets (match_id, team, batsman_name, runs_at_fall, overs_at_fall, wicket_number) VALUES (?, ?, ?, ?, ?, ?)");
    
    $stmt->bind_param("issidi", 
        $data['match_id'],
        $data['team'],
        $data['batsman_name'],
        $data['runs_at_fall'],
        $data['overs_at_fall'],
        $data['wicket_number']
    );
    
    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendSuccess(['id' => $newId], 'Fall of wicket added successfully');
    } else {
        sendError('Failed to add fall of wicket: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['id'])) {
        sendError('Invalid data or missing wicket ID');
    }
    
    $wicketId = intval($data['id']);
    
    // Build dynamic update query
    $updates = [];
    $types = '';
    $values = [];
    
    $allowedFields = ['batsman_name', 'runs_at_fall', 'overs_at_fall', 'wicket_number'];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            
            if (in_array($field, ['runs_at_fall', 'wicket_number'])) {
                $types .= 'i';
            } elseif ($field === 'overs_at_fall') {
                $types .= 'd';
            } else {
                $types .= 's';
            }
            
            $values[] = $data[$field];
        }
    }
    
    if (empty($updates)) {
        sendError('No fields to update');
    }
    
    $types .= 'i';
    $values[] = $wicketId;
    
    $sql = "UPDATE fall_of_wickets SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$values);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $wicketId], 'Fall of wicket updated successfully');
        } else {
            sendError('No wicket found or no changes made', 404);
        }
    } else {
        sendError('Failed to update fall of wicket: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handleDelete($conn) {
    $wicketId = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$wicketId) {
        sendError('Wicket ID is required');
    }
    
    $stmt = $conn->prepare("DELETE FROM fall_of_wickets WHERE id = ?");
    $stmt->bind_param("i", $wicketId);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $wicketId], 'Fall of wicket deleted successfully');
        } else {
            sendError('No wicket found', 404);
        }
    } else {
        sendError('Failed to delete fall of wicket: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

$conn->close();
?>
