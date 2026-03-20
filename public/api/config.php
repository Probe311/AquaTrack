<?php
/**
 * Configuration BDD - charge les variables depuis .env (dossier parent du projet)
 * Sur o2switch : .env à la racine du site. Fichiers PHP : UTF-8 sans BOM.
 */
ini_set('display_errors', '0');

if (!extension_loaded('mysqli')) {
  header('Content-Type: application/json; charset=utf-8');
  http_response_code(500);
  echo json_encode(['error' => 'PHP mysqli extension required'], JSON_UNESCAPED_UNICODE);
  exit;
}
mysqli_report(MYSQLI_REPORT_OFF);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

set_error_handler(function ($severity, $message, $file, $line) {
  throw new ErrorException($message, 0, $severity, $file, $line);
});
set_exception_handler(function (Throwable $e) {
  if (!headers_sent()) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
  }
  $msg = (getenv('APP_ENV') === 'dev' || (isset($_ENV['APP_ENV']) && $_ENV['APP_ENV'] === 'dev'))
    ? $e->getMessage()
    : 'Erreur serveur';
  echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
  exit;
});

// .env : plusieurs chemins possibles (racine site, parent, grand-parent)
$envCandidates = [__DIR__ . '/../.env', __DIR__ . '/../../.env', __DIR__ . '/../../../.env'];
$envPath = null;
foreach ($envCandidates as $path) {
  if ($path && file_exists($path) && is_readable($path)) {
    $envPath = $path;
    break;
  }
}
if ($envPath) {
  $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  if ($lines === false) {
    $lines = [];
  }
  foreach ($lines as $line) {
    $line = trim($line);
    if ($line === '' || strpos($line, '#') === 0) continue;
    if (strpos($line, '=') !== false) {
      list($k, $v) = explode('=', $line, 2);
      $k = trim($k);
      $v = trim($v, " \t\"'");
      if (!array_key_exists($k, $_ENV)) $_ENV[$k] = $v;
    }
  }
}
define('ENV_FILE_LOADED', $envPath !== null);

define('DB_HOST', $_ENV['DB_HOST'] ?? 'localhost');
define('DB_USER', $_ENV['DB_USER'] ?? '');
define('DB_PASSWORD', $_ENV['DB_PASSWORD'] ?? '');
define('DB_NAME', $_ENV['DB_NAME'] ?? '');

function isDev(): bool {
  return getenv('APP_ENV') === 'dev' || (isset($_ENV['APP_ENV']) && $_ENV['APP_ENV'] === 'dev');
}

function getConnection(): mysqli {
  if (!defined('DB_NAME') || DB_NAME === '') {
    http_response_code(500);
    echo json_encode(['error' => 'Database not configured. Add a .env file with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME.'], JSON_UNESCAPED_UNICODE);
    exit;
  }
  $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);
  if ($conn->connect_error) {
    http_response_code(500);
    $detail = $conn->connect_error;
    $msg = isDev() ? 'Database connection failed: ' . $detail : 'Database connection failed';
    $payload = ['error' => $msg];
    if (isset($_GET['debug']) && $_GET['debug'] === '1') {
      $payload['debug'] = [
        'env_found' => defined('ENV_FILE_LOADED') && ENV_FILE_LOADED,
        'db_name_set' => defined('DB_NAME') && DB_NAME !== '',
        'connect_error' => $detail,
      ];
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
  }
  $conn->set_charset('utf8mb4');
  return $conn;
}

function dbErrorMessage(mysqli $conn): string {
  return isDev() && $conn->error ? 'Database error: ' . $conn->error : 'Database error';
}

function jsonResponse($data, int $code = 200): void {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
}

function jsonError(string $msg, int $code = 400): void {
  jsonResponse(['error' => $msg], $code);
}

function generateId(): string {
  return sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
    random_int(0, 0xffff), random_int(0, 0xffff),
    random_int(0, 0xffff), random_int(0, 0x0fff) | 0x4000,
    random_int(0, 0x3fff) | 0x8000, random_int(0, 0xffff),
    random_int(0, 0xffff), random_int(0, 0xffff)
  );
}
