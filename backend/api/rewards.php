<?php
/**
 * API Récompenses
 * GET    /api/rewards.php       - Liste les récompenses
 * POST   /api/rewards.php       - Créer une récompense
 * PUT    /api/rewards.php?id=X  - Modifier une récompense
 * DELETE /api/rewards.php?id=X  - Supprimer une récompense
 */
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, title as nom, description, points_required as pointsRequis, image, available as disponible, stock FROM rewards ORDER BY id ASC");
    echo json_encode($stmt->fetchAll());

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if (!isset($data->nom) || !isset($data->pointsRequis)) {
        http_response_code(400); echo json_encode(['error' => 'Nom et points requis']); exit;
    }
    $stmt = $pdo->prepare("INSERT INTO rewards (title, points_required, description, image, available, stock) VALUES (?,?,?,?,?,?)");
    $stmt->execute([$data->nom, (int)$data->pointsRequis, $data->description ?? '', $data->image ?? '', $data->disponible ?? 1, $data->stock ?? -1]);
    echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    if (!isset($_GET['id'])) { http_response_code(400); echo json_encode(['error' => 'ID requis']); exit; }
    $id = (int)$_GET['id'];
    $data = json_decode(file_get_contents("php://input"));
    $fields = []; $values = [];
    if (isset($data->nom)) { $fields[] = "title = ?"; $values[] = $data->nom; }
    if (isset($data->pointsRequis)) { $fields[] = "points_required = ?"; $values[] = (int)$data->pointsRequis; }
    if (isset($data->description)) { $fields[] = "description = ?"; $values[] = $data->description; }
    if (isset($data->image)) { $fields[] = "image = ?"; $values[] = $data->image; }
    if (isset($data->disponible)) { $fields[] = "available = ?"; $values[] = (int)$data->disponible; }
    if (isset($data->stock)) { $fields[] = "stock = ?"; $values[] = (int)$data->stock; }
    if (empty($fields)) { http_response_code(400); echo json_encode(['error' => 'Aucun champ']); exit; }
    $values[] = $id;
    $pdo->prepare("UPDATE rewards SET " . implode(', ', $fields) . " WHERE id = ?")->execute($values);
    echo json_encode(['success' => true]);

} elseif ($method === 'DELETE') {
    if (!isset($_GET['id'])) { http_response_code(400); echo json_encode(['error' => 'ID requis']); exit; }
    try {
        $stmt = $pdo->prepare("DELETE FROM rewards WHERE id = ?"); $stmt->execute([(int)$_GET['id']]);
        echo json_encode(['success' => $stmt->rowCount() > 0]);
    } catch (PDOException $e) {
        if ($e->getCode() == '23000' || strpos($e->getMessage(), 'FOREIGN KEY') !== false) {
            http_response_code(400);
            echo json_encode(['error' => 'Impossible de supprimer : cette récompense a déjà été échangée par des clients.']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Erreur serveur lors de la suppression.']);
        }
    }

} else {
    http_response_code(405); echo json_encode(['error' => 'Méthode non autorisée']);
}
