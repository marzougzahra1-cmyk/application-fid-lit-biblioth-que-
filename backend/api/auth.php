<?php
/**
 * API d'authentification
 * POST /api/auth.php - Connexion administrateur
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'POST' && $method !== 'PUT') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

if ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));
    if (!isset($data->username) || !isset($data->currentPassword) || !isset($data->newPassword)) {
        http_response_code(400);
        echo json_encode(['error' => 'Données manquantes']);
        exit;
    }

    $pdo = getDB();
    $stmt = $pdo->prepare("SELECT id, password_hash FROM users WHERE username = ?");
    $stmt->execute([$data->username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($data->currentPassword, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Mot de passe actuel incorrect']);
        exit;
    }

    $newHash = password_hash($data->newPassword, PASSWORD_DEFAULT);
    $updateStmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $updateStmt->execute([$newHash, $user['id']]);

    echo json_encode(['success' => true]);
    exit;
}

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->username) || !isset($data->password)) {
    http_response_code(400);
    echo json_encode(['error' => 'Nom d\'utilisateur et mot de passe requis']);
    exit;
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT id, username, password_hash FROM users WHERE username = ?");
$stmt->execute([$data->username]);
$user = $stmt->fetch();

if (!$user || !password_verify($data->password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Identifiants incorrects']);
    exit;
}

// Générer un token simple pour la session
$token = bin2hex(random_bytes(32));

echo json_encode([
    'success' => true,
    'message' => 'Connexion réussie',
    'user' => [
        'id' => $user['id'],
        'username' => $user['username']
    ],
    'token' => $token
]);
