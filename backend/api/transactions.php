<?php
/**
 * API Transactions
 * GET  /api/transactions.php              - Liste toutes les transactions
 * POST /api/transactions.php              - Créer une transaction (calcul auto des points)
 */
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../utils/Mailer.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

if ($method === 'GET') {
    $sql = "SELECT t.id, CONCAT('TRX-', LPAD(t.id, 4, '0')) as reference, t.client_id as clientId,
            CONCAT(c.first_name, ' ', c.last_name) as clientNom, t.transaction_date as date,
            CASE WHEN t.transaction_type IN ('purchase','borrow') THEN 'Gain' ELSE 'Échange' END as type,
            t.points_earned as points, t.amount, t.description as motif,
            CASE t.status WHEN 'completed' THEN 'Complété' WHEN 'pending' THEN 'En attente' ELSE 'Annulé' END as statut
            FROM transactions t JOIN clients c ON c.id = t.client_id";
    $params = [];
    if (isset($_GET['client_id'])) { $sql .= " WHERE t.client_id = ?"; $params[] = (int)$_GET['client_id']; }
    $sql .= " ORDER BY t.transaction_date DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode($stmt->fetchAll());

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if (!isset($data->client_id) || !isset($data->transaction_type)) {
        http_response_code(400); echo json_encode(['error' => 'client_id et transaction_type requis']); exit;
    }
    $clientId = (int)$data->client_id;
    $type = $data->transaction_type;
    $amount = isset($data->amount) ? (float)$data->amount : 0.00;
    $description = $data->description ?? '';
    if (!in_array($type, ['purchase','borrow','return'])) {
        http_response_code(400); echo json_encode(['error' => 'Type invalide']); exit;
    }
    $stmtCard = $pdo->prepare("SELECT id, total_points FROM loyalty_cards WHERE client_id = ? AND status = 'active'");
    $stmtCard->execute([$clientId]);
    $card = $stmtCard->fetch();
    if (!$card) { http_response_code(400); echo json_encode(['error' => 'Pas de carte active']); exit; }

    $pointsEarned = 0;
    if ($type === 'purchase') $pointsEarned = (int)floor($amount / 10);
    elseif ($type === 'borrow') $pointsEarned = 1;
    if (isset($data->points) && is_numeric($data->points)) $pointsEarned = (int)$data->points;

    try {
        $pdo->beginTransaction();
        $stmtIns = $pdo->prepare("INSERT INTO transactions (client_id, transaction_type, amount, points_earned, description, status) VALUES (?,?,?,?,?,'completed')");
        $stmtIns->execute([$clientId, $type, $amount, $pointsEarned, $description]);
        if ($pointsEarned != 0) {
            $pdo->prepare("UPDATE loyalty_cards SET total_points = total_points + ? WHERE client_id = ? AND status = 'active'")->execute([$pointsEarned, $clientId]);
        }
        $pdo->commit();
        $bal = $pdo->prepare("SELECT total_points FROM loyalty_cards WHERE client_id = ?"); $bal->execute([$clientId]);
        $newBalance = (int)$bal->fetchColumn();

        // Envoi d'email si déduction de points
        if ($pointsEarned < 0) {
            $stmtClient = $pdo->prepare("SELECT email, first_name FROM clients WHERE id = ?");
            $stmtClient->execute([$clientId]);
            $client = $stmtClient->fetch();
            if ($client && $client['email']) {
                $absPoints = abs($pointsEarned);
                $subject = "Utilisation de vos points de fidélité";
                $body = "Bonjour {$client['first_name']},<br><br>Nous vous confirmons l'utilisation de <strong>{$absPoints} points</strong> sur votre carte de fidélité.<br>Motif : {$description}.<br>Votre nouveau solde est de <strong>{$newBalance} points</strong>.<br><br>Merci pour votre fidélité !";
                Mailer::send($client['email'], $subject, $body);
            }
        }

        echo json_encode(['success' => true, 'points_earned' => $pointsEarned, 'new_balance' => $newBalance, 'transaction_id' => (int)$pdo->lastInsertId()]);
    } catch (PDOException $e) {
        $pdo->rollBack(); http_response_code(500); echo json_encode(['error' => $e->getMessage()]);
    }
} else {
    http_response_code(405); echo json_encode(['error' => 'Méthode non autorisée']);
}
