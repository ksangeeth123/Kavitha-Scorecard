<?php
/**
 * Bowlers API Endpoint
 * Handles CRUD operations for bowler statistics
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
        $stmt = $conn->prepare("SELECT * FROM bowlers WHERE match_id = ? AND team = ? ORDER BY wickets DESC, economy_rate ASC");
        $stmt->bind_param("is", $matchId, $team);
    } else {
        $stmt = $conn->prepare("SELECT * FROM bowlers WHERE match_id = ? ORDER BY team, wickets DESC");
        $stmt->bind_param("i", $matchId);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $bowlers = [];
    while ($row = $result->fetch_assoc()) {
        $bowlers[] = $row;
    }
    
    sendSuccess($bowlers);
    $stmt->close();
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        sendError('Invalid JSON data');
    }
    
    // Validate required fields
    $required = ['match_id', 'team', 'bowler_name'];
    foreach ($required as $field) {
        if (!isset($data[$field])) {
            sendError("Missing required field: $field");
        }
    }
    
    // Calculate economy rate
    $economyRate = 0;
    if (isset($data['overs']) && isset($data['runs_conceded']) && $data['overs'] > 0) {
        $economyRate = $data['runs_conceded'] / $data['overs'];
    }
    
    $stmt = $conn->prepare("INSERT INTO bowlers (match_id, team, bowler_name, overs, maidens, runs_conceded, wickets, economy_rate, dots, is_bowling) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    
    $overs = $data['overs'] ?? 0;
    $maidens = $data['maidens'] ?? 0;
    $runsConceded = $data['runs_conceded'] ?? 0;
    $wickets = $data['wickets'] ?? 0;
    $dots = $data['dots'] ?? 0;
    $isBowling = $data['is_bowling'] ?? false;
    
    $stmt->bind_param("issdiiddi", 
        $data['match_id'],
        $data['team'],
        $data['bowler_name'],
        $overs,
        $maidens,
        $runsConceded,
        $wickets,
        $economyRate,
        $dots,
        $isBowling
    );
    
    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendSuccess(['id' => $newId], 'Bowler added successfully');
    } else {
        sendError('Failed to add bowler: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['id'])) {
        sendError('Invalid data or missing bowler ID');
    }
    
    $bowlerId = intval($data['id']);
    
    // Calculate economy rate if overs and runs are provided
    if (isset($data['overs']) && isset($data['runs_conceded']) && $data['overs'] > 0) {
        $data['economy_rate'] = $data['runs_conceded'] / $data['overs'];
    }
    
    // Build dynamic update query
    $updates = [];
    $types = '';
    $values = [];
    
    $allowedFields = [
        'bowler_name', 'overs', 'maidens', 'runs_conceded', 'wickets',
        'economy_rate', 'dots', 'is_bowling'
    ];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            
            if (in_array($field, ['maidens', 'runs_conceded', 'wickets', 'dots', 'is_bowling'])) {
                $types .= 'i';
            } elseif (in_array($field, ['overs', 'economy_rate'])) {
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
    $values[] = $bowlerId;
    
    $sql = "UPDATE bowlers SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$values);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $bowlerId], 'Bowler updated successfully');
        } else {
            sendError('No bowler found or no changes made', 404);
        }
    } else {
        sendError('Failed to update bowler: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handleDelete($conn) {
    $bowlerId = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$bowlerId) {
        sendError('Bowler ID is required');
    }
    
    $stmt = $conn->prepare("DELETE FROM bowlers WHERE id = ?");
    $stmt->bind_param("i", $bowlerId);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $bowlerId], 'Bowler deleted successfully');
        } else {
            sendError('No bowler found', 404);
        }
    } else {
        sendError('Failed to delete bowler: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

$conn->close();
?>
