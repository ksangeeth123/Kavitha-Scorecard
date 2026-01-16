<?php
/**
 * Match API Endpoint
 * Handles CRUD operations for match data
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
    $matchId = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if ($matchId) {
        // Get specific match
        $stmt = $conn->prepare("SELECT * FROM matches WHERE id = ?");
        $stmt->bind_param("i", $matchId);
    } else {
        // Get latest live or upcoming match
        $stmt = $conn->prepare("SELECT * FROM matches WHERE match_status IN ('live', 'upcoming') ORDER BY match_date DESC, id DESC LIMIT 1");
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $match = $result->fetch_assoc();
        sendSuccess($match);
    } else {
        sendError('No match found', 404);
    }
    
    $stmt->close();
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        sendError('Invalid JSON data');
    }
    
    // Validate required fields
    $required = ['team1', 'team2', 'venue', 'match_date', 'match_type'];
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            sendError("Missing required field: $field");
        }
    }
    
    $stmt = $conn->prepare("INSERT INTO matches (team1, team2, venue, match_date, match_type, match_status, toss_winner, toss_decision) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    
    $status = $data['match_status'] ?? 'upcoming';
    $tossWinner = $data['toss_winner'] ?? null;
    $tossDecision = $data['toss_decision'] ?? null;
    
    $stmt->bind_param("ssssssss", 
        $data['team1'], 
        $data['team2'], 
        $data['venue'], 
        $data['match_date'], 
        $data['match_type'], 
        $status,
        $tossWinner,
        $tossDecision
    );
    
    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendSuccess(['id' => $newId], 'Match created successfully');
    } else {
        sendError('Failed to create match: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['id'])) {
        sendError('Invalid data or missing match ID');
    }
    
    $matchId = intval($data['id']);
    
    // Build dynamic update query
    $updates = [];
    $types = '';
    $values = [];
    
    $allowedFields = [
        'team1', 'team2', 'team1_score', 'team1_wickets', 'team1_overs',
        'team2_score', 'team2_wickets', 'team2_overs', 'venue', 'match_date',
        'match_status', 'current_innings', 'toss_winner', 'toss_decision', 'match_type'
    ];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            
            // Determine type for bind_param
            if (in_array($field, ['team1_score', 'team1_wickets', 'team2_score', 'team2_wickets', 'current_innings'])) {
                $types .= 'i';
            } elseif (in_array($field, ['team1_overs', 'team2_overs'])) {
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
    
    $types .= 'i'; // for match_id
    $values[] = $matchId;
    
    $sql = "UPDATE matches SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$values);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $matchId], 'Match updated successfully');
        } else {
            sendError('No match found or no changes made', 404);
        }
    } else {
        sendError('Failed to update match: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handleDelete($conn) {
    $matchId = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$matchId) {
        sendError('Match ID is required');
    }
    
    $stmt = $conn->prepare("DELETE FROM matches WHERE id = ?");
    $stmt->bind_param("i", $matchId);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $matchId], 'Match deleted successfully');
        } else {
            sendError('No match found', 404);
        }
    } else {
        sendError('Failed to delete match: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

$conn->close();
?>
