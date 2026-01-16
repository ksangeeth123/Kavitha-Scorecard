<?php
/**
 * Batsmen API Endpoint
 * Handles CRUD operations for batsman statistics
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
        $stmt = $conn->prepare("SELECT * FROM batsmen WHERE match_id = ? AND team = ? ORDER BY batting_position ASC");
        $stmt->bind_param("is", $matchId, $team);
    } else {
        $stmt = $conn->prepare("SELECT * FROM batsmen WHERE match_id = ? ORDER BY team, batting_position ASC");
        $stmt->bind_param("i", $matchId);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $batsmen = [];
    while ($row = $result->fetch_assoc()) {
        $batsmen[] = $row;
    }
    
    sendSuccess($batsmen);
    $stmt->close();
}

function handlePost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        sendError('Invalid JSON data');
    }
    
    // Validate required fields
    $required = ['match_id', 'team', 'batsman_name', 'batting_position'];
    foreach ($required as $field) {
        if (!isset($data[$field])) {
            sendError("Missing required field: $field");
        }
    }
    
    // Calculate strike rate
    $strikeRate = 0;
    if (isset($data['runs']) && isset($data['balls']) && $data['balls'] > 0) {
        $strikeRate = ($data['runs'] / $data['balls']) * 100;
    }
    
    $stmt = $conn->prepare("INSERT INTO batsmen (match_id, team, batsman_name, runs, balls, fours, sixes, strike_rate, is_out, dismissal_type, bowler_name, fielder_name, batting_position, is_on_strike) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    
    $runs = $data['runs'] ?? 0;
    $balls = $data['balls'] ?? 0;
    $fours = $data['fours'] ?? 0;
    $sixes = $data['sixes'] ?? 0;
    $isOut = $data['is_out'] ?? false;
    $dismissalType = $data['dismissal_type'] ?? null;
    $bowlerName = $data['bowler_name'] ?? null;
    $fielderName = $data['fielder_name'] ?? null;
    $isOnStrike = $data['is_on_strike'] ?? false;
    
    $stmt->bind_param("issiiidisssii", 
        $data['match_id'],
        $data['team'],
        $data['batsman_name'],
        $runs,
        $balls,
        $fours,
        $sixes,
        $strikeRate,
        $isOut,
        $dismissalType,
        $bowlerName,
        $fielderName,
        $data['batting_position'],
        $isOnStrike
    );
    
    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendSuccess(['id' => $newId], 'Batsman added successfully');
    } else {
        sendError('Failed to add batsman: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handlePut($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['id'])) {
        sendError('Invalid data or missing batsman ID');
    }
    
    $batsmanId = intval($data['id']);
    
    // Calculate strike rate if runs and balls are provided
    if (isset($data['runs']) && isset($data['balls']) && $data['balls'] > 0) {
        $data['strike_rate'] = ($data['runs'] / $data['balls']) * 100;
    }
    
    // Build dynamic update query
    $updates = [];
    $types = '';
    $values = [];
    
    $allowedFields = [
        'batsman_name', 'runs', 'balls', 'fours', 'sixes', 'strike_rate',
        'is_out', 'dismissal_type', 'bowler_name', 'fielder_name', 
        'batting_position', 'is_on_strike'
    ];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            
            if (in_array($field, ['runs', 'balls', 'fours', 'sixes', 'batting_position', 'is_out', 'is_on_strike'])) {
                $types .= 'i';
            } elseif ($field === 'strike_rate') {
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
    $values[] = $batsmanId;
    
    $sql = "UPDATE batsmen SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$values);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $batsmanId], 'Batsman updated successfully');
        } else {
            sendError('No batsman found or no changes made', 404);
        }
    } else {
        sendError('Failed to update batsman: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

function handleDelete($conn) {
    $batsmanId = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$batsmanId) {
        sendError('Batsman ID is required');
    }
    
    $stmt = $conn->prepare("DELETE FROM batsmen WHERE id = ?");
    $stmt->bind_param("i", $batsmanId);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendSuccess(['id' => $batsmanId], 'Batsman deleted successfully');
        } else {
            sendError('No batsman found', 404);
        }
    } else {
        sendError('Failed to delete batsman: ' . $stmt->error, 500);
    }
    
    $stmt->close();
}

$conn->close();
?>
