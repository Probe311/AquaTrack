<?php
require_once __DIR__ . '/config.php';

function rowToStock(array $row): array {
  return [
    'id' => $row['id'],
    'aquariumId' => $row['aquarium_id'],
    'speciesId' => $row['species_id'],
    'count' => (int) $row['count'],
  ];
}

try {
  $conn = getConnection();
  $method = $_SERVER['REQUEST_METHOD'];

  if ($method === 'GET') {
    $aquariumId = isset($_GET['aquarium_id']) ? trim($_GET['aquarium_id']) : null;
    if (!$aquariumId) {
      jsonError('aquarium_id required', 400);
      exit;
    }
    $stmt = $conn->prepare("SELECT id, aquarium_id, species_id, `count` FROM aquarium_stock WHERE aquarium_id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('s', $aquariumId);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_result($id, $aquarium_id, $species_id, $count);
    $data = [];
    while ($stmt->fetch()) {
      $data[] = rowToStock([
        'id' => $id,
        'aquarium_id' => $aquarium_id,
        'species_id' => $species_id,
        'count' => $count,
      ]);
    }
    $stmt->close();
    jsonResponse($data);
    exit;
  }

  if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['aquariumId']) || !isset($input['speciesId']) || !isset($input['count'])) {
      jsonError('Invalid body: aquariumId, speciesId, count required', 400);
      exit;
    }
    $id = generateId();
    $aquariumId = $input['aquariumId'];
    $speciesId = $input['speciesId'];
    $count = (int) $input['count'];

    $stmt = $conn->prepare("INSERT INTO aquarium_stock (id, aquarium_id, species_id, `count`) VALUES (?, ?, ?, ?)");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('sssi', $id, $aquariumId, $speciesId, $count);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    jsonResponse([
      'id' => $id,
      'aquariumId' => $aquariumId,
      'speciesId' => $speciesId,
      'count' => $count,
    ], 201);
    exit;
  }

  if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['id']) || !isset($input['count'])) {
      jsonError('Invalid body: id and count required', 400);
      exit;
    }
    $id = $input['id'];
    $count = (int) $input['count'];
    $stmt = $conn->prepare("UPDATE aquarium_stock SET `count` = ? WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('is', $count, $id);
    if (!$stmt->execute()) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    if ($stmt->affected_rows === 0) {
      jsonError('Not found or no change', 404);
      exit;
    }
    $stmt->close();
    $stmt = $conn->prepare("SELECT id, aquarium_id, species_id, `count` FROM aquarium_stock WHERE id = ?");
    if ($stmt === false) {
      jsonError(dbErrorMessage($conn), 500);
      exit;
    }
    $stmt->bind_param('s', $id);
    $stmt->execute();
    $stmt->bind_result($rid, $aquarium_id, $species_id, $rcount);
    $stmt->fetch();
    $stmt->close();
    jsonResponse(rowToStock([
      'id' => $rid,
      'aquarium_id' => $aquarium_id,
      'species_id' => $species_id,
      'count' => $rcount,
    ]));
    exit;
  }

  if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? trim($_GET['id']) : null;
    if (!$id) {
      jsonError('id required', 400);
      exit;
    }
    $stmt = $conn->prepare("DELETE FROM aquarium_stock WHERE id = ?");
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
