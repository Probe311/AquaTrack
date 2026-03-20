<?php
/**
 * Endpoint de santé : vérifie PHP et la connexion MySQL.
 * GET /api/health.php → { "ok": true, "db": true } ou { "ok": false, "db": false, "error": "..." }
 * GET /api/health.php?debug=1 → ajoute "debug": { "env_found", "db_name_set", "connect_error" } pour diagnostiquer.
 */
header('Content-Type: application/json; charset=utf-8');

try {
  require_once __DIR__ . '/config.php';
  getConnection();
  http_response_code(200);
  $out = ['ok' => true, 'db' => true];
  if (isset($_GET['debug']) && $_GET['debug'] === '1') {
    $out['debug'] = [
      'env_found' => defined('ENV_FILE_LOADED') && ENV_FILE_LOADED,
      'db_name_set' => defined('DB_NAME') && DB_NAME !== '',
    ];
  }
  echo json_encode($out, JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
  http_response_code(500);
  $msg = (function_exists('isDev') && isDev()) ? $e->getMessage() : 'Database connection failed';
  echo json_encode(['ok' => false, 'db' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
}
