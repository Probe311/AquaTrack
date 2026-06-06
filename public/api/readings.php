<?php
require_once __DIR__ . '/config.php';

try {
  $conn = getConnection();
  $method = $_SERVER['REQUEST_METHOD'];

  if ($method === 'GET') {
    $aquariumId = isset($_GET['aquarium_id']) ? trim($_GET['aquarium_id']) : null;
    $sql = "SELECT id, `date`, aquarium_id, no2, no3, gh, kh, ph, cl2, co2, temperature, notes FROM readings";
    $params = [];
    $types = '';
    if ($aquariumId !== null && $aquariumId !== '') {
      $sql .= " WHERE aquarium_id = ?";
      $params[] = $aquariumId;
      $types .= 's';
    }
    $sql .= " ORDER BY `date` DESC";
    $stmt = $conn->prepare($sql);
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    if (!empty($params)) $stmt->bind_param($types, ...$params);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_result($id, $date, $aquarium_id, $no2, $no3, $gh, $kh, $ph, $cl2, $co2, $temperature, $notes);
    $data = [];
    while ($stmt->fetch()) {
      $data[] = [
        'id' => $id,
        'date' => $date ? date('c', strtotime($date)) : date('c'),
        'aquariumId' => $aquarium_id,
        'no2' => $no2 !== null ? (float) $no2 : null,
        'no3' => $no3 !== null ? (float) $no3 : null,
        'gh' => $gh !== null ? (float) $gh : null,
        'kh' => $kh !== null ? (float) $kh : null,
        'ph' => $ph !== null ? (float) $ph : null,
        'cl2' => $cl2 !== null ? (float) $cl2 : null,
        'co2' => $co2 !== null ? (float) $co2 : null,
        'temperature' => $temperature !== null ? (float) $temperature : null,
        'notes' => $notes,
      ];
    }
    $stmt->close();
    jsonResponse($data);
    exit;
  }

  if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['date'])) {
      jsonError('Invalid body: date required', 400);
      exit;
    }
    $id = generateId();
    $date = $input['date'];
    $aquariumId = $input['aquariumId'] ?? null;
    $no2 = isset($input['no2']) ? (float) $input['no2'] : null;
    $no3 = isset($input['no3']) ? (float) $input['no3'] : null;
    $gh = isset($input['gh']) ? (float) $input['gh'] : null;
    $kh = isset($input['kh']) ? (float) $input['kh'] : null;
    $ph = isset($input['ph']) ? (float) $input['ph'] : null;
    $cl2 = isset($input['cl2']) ? (float) $input['cl2'] : null;
    $co2 = isset($input['co2']) ? (float) $input['co2'] : null;
    $temperature = isset($input['temperature']) ? (float) $input['temperature'] : null;
    $notes = $input['notes'] ?? null;

    $stmt = $conn->prepare("INSERT INTO readings (id, `date`, aquarium_id, no2, no3, gh, kh, ph, cl2, co2, temperature, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $dateMysql = date('Y-m-d H:i:s', strtotime($date));
    $aquariumIdForDb = ($aquariumId !== null && $aquariumId !== '') ? $aquariumId : null;
    $no2v = $no2 ?? 0;
    $no3v = $no3 ?? 0;
    $ghv = $gh ?? 0;
    $khv = $kh ?? 0;
    $phv = $ph ?? 0;
    $cl2v = $cl2 ?? 0;
    $co2v = $co2 ?? 0;
    $tempv = $temperature ?? 0;
    $notesStr = $notes ?? '';
    $stmt->bind_param('sssdddddddds', $id, $dateMysql, $aquariumIdForDb, $no2v, $no3v, $ghv, $khv, $phv, $cl2v, $co2v, $tempv, $notesStr);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $row = [
      'id' => $id,
      'date' => $date,
      'aquariumId' => $aquariumId,
      'no2' => $no2, 'no3' => $no3, 'gh' => $gh, 'kh' => $kh, 'ph' => $ph,
      'cl2' => $cl2, 'co2' => $co2, 'temperature' => $temperature, 'notes' => $notes,
    ];
    jsonResponse($row, 201);
    exit;
  }

  if ($method === 'PATCH') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['id'])) {
      jsonError('Invalid body: id required', 400);
      exit;
    }
    $id = trim($input['id']);
    $aquariumId = array_key_exists('aquariumId', $input) ? ($input['aquariumId'] !== null && $input['aquariumId'] !== '' ? trim($input['aquariumId']) : null) : null;
    $stmt = $conn->prepare("UPDATE readings SET aquarium_id = ? WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('ss', $aquariumId, $id);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    if ($stmt->affected_rows === 0) {
      jsonError('Not found', 404);
      exit;
    }
    $stmt->close();
    // Return updated reading (same format as GET)
    $stmt = $conn->prepare("SELECT id, `date`, aquarium_id, no2, no3, gh, kh, ph, cl2, co2, temperature, notes FROM readings WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('s', $id);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_result($rid, $date, $aquarium_id, $no2, $no3, $gh, $kh, $ph, $cl2, $co2, $temperature, $notes);
    if (!$stmt->fetch()) {
      jsonError('Not found', 404);
      exit;
    }
    $row = [
      'id' => $rid,
      'date' => $date ? date('c', strtotime($date)) : date('c'),
      'aquariumId' => $aquarium_id,
      'no2' => $no2 !== null ? (float) $no2 : null,
      'no3' => $no3 !== null ? (float) $no3 : null,
      'gh' => $gh !== null ? (float) $gh : null,
      'kh' => $kh !== null ? (float) $kh : null,
      'ph' => $ph !== null ? (float) $ph : null,
      'cl2' => $cl2 !== null ? (float) $cl2 : null,
      'co2' => $co2 !== null ? (float) $co2 : null,
      'temperature' => $temperature !== null ? (float) $temperature : null,
      'notes' => $notes,
    ];
    $stmt->close();
    jsonResponse($row);
    exit;
  }

  if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? trim($_GET['id']) : null;
    if (!$id) {
      jsonError('id required', 400);
      exit;
    }
    $stmt = $conn->prepare("DELETE FROM readings WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('s', $id);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    if ($stmt->affected_rows === 0) {
      jsonError('Not found or already deleted', 404);
      exit;
    }
    http_response_code(204);
    exit;
  }

  jsonError('Method not allowed', 405);
} catch (Throwable $e) {
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
