<?php
require_once __DIR__ . '/config.php';

function rowToAquarium(array $row): array {
  return [
    'id' => $row['id'],
    'name' => $row['name'],
    'volumeL' => (float) $row['volume_l'],
    'createdAt' => $row['created_at'] ? date('c', strtotime($row['created_at'])) : null,
  ];
}

try {
  $conn = getConnection();
  $method = $_SERVER['REQUEST_METHOD'];

  if ($method === 'GET') {
    $id = isset($_GET['id']) ? trim($_GET['id']) : null;
    if ($id) {
      $stmt = $conn->prepare("SELECT id, name, volume_l, created_at FROM aquariums WHERE id = ?");
      if ($stmt === false) {
        jsonError(dbErrorMessage($conn), 500);
        exit;
      }
      $stmt->bind_param('s', $id);
      if (!$stmt->execute()) {
        jsonError(dbErrorMessage($conn), 500);
        exit;
      }
      $stmt->bind_result($rid, $name, $volume_l, $created_at);
      if (!$stmt->fetch()) {
        $stmt->close();
        jsonError('Aquarium not found', 404);
        exit;
      }
      $stmt->close();
      jsonResponse(rowToAquarium([
        'id' => $rid,
        'name' => $name,
        'volume_l' => $volume_l,
        'created_at' => $created_at,
      ]));
    } else {
      $result = $conn->query("SELECT id, name, volume_l, created_at FROM aquariums ORDER BY name");
      if ($result === false) {
        jsonError(dbErrorMessage($conn), 500);
        exit;
      }
      $data = [];
      while ($row = $result->fetch_assoc()) {
        $data[] = rowToAquarium($row);
      }
      jsonResponse($data);
    }
    exit;
  }

  if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['name']) || !isset($input['volumeL'])) {
      jsonError('Invalid body: name and volumeL required', 400);
      exit;
    }
    $id = generateId();
    $name = $input['name'];
    $volumeL = (float) $input['volumeL'];
    $createdAt = $input['createdAt'] ?? date('c');
    $createdMysql = date('Y-m-d H:i:s', strtotime($createdAt));

    $stmt = $conn->prepare("INSERT INTO aquariums (id, name, volume_l, created_at) VALUES (?, ?, ?, ?)");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('ssds', $id, $name, $volumeL, $createdMysql);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    jsonResponse([
      'id' => $id,
      'name' => $name,
      'volumeL' => $volumeL,
      'createdAt' => $createdAt,
    ], 201);
    exit;
  }

  if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['id'])) {
      jsonError('Invalid body: id required', 400);
      exit;
    }
    $id = $input['id'];
    $updates = [];
    $params = [];
    $types = '';
    if (isset($input['name'])) { $updates[] = 'name = ?'; $params[] = $input['name']; $types .= 's'; }
    if (isset($input['volumeL'])) { $updates[] = 'volume_l = ?'; $params[] = (float) $input['volumeL']; $types .= 'd'; }
    if (empty($updates)) {
      jsonError('Nothing to update', 400);
      exit;
    }
    $params[] = $id;
    $types .= 's';
    $sql = "UPDATE aquariums SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($sql);
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param($types, ...$params);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    if ($stmt->affected_rows === 0) {
      jsonError('Not found or no change', 404);
      exit;
    }
    $stmt->close();
    $stmt = $conn->prepare("SELECT id, name, volume_l, created_at FROM aquariums WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('s', $id);
    $stmt->execute();
    $stmt->bind_result($rid, $name, $volume_l, $created_at);
    $stmt->fetch();
    $stmt->close();
    jsonResponse(rowToAquarium([
      'id' => $rid,
      'name' => $name,
      'volume_l' => $volume_l,
      'created_at' => $created_at,
    ]));
    exit;
  }

  if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? trim($_GET['id']) : null;
    if (!$id) {
      jsonError('id required', 400);
      exit;
    }
    $stmt = $conn->prepare("DELETE FROM aquariums WHERE id = ?");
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
