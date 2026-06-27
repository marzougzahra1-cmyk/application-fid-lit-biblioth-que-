<?php
/**
 * API Échange de Récompenses (Point Redemptions)
 * POST /api/redemptions.php - Échanger des points contre une récompense
 * Validation: solde suffisant, stock disponible, SQL transaction atomique
 */
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../utils/Mailer.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

if ($method === 'GET') {
    $sql = "SELECT pr.id, pr.client_id as clientId, CONCAT(c.first_name, ' ', c.last_name) as clientNom,
            pr.reward_id as rewardId, r.title as rewardNom, pr.points_used as pointsUtilises,
            pr.redemption_date as date
            FROM point_redemptions pr
            JOIN clients c ON c.id = pr.client_id
            JOIN rewards r ON r.id = pr.reward_id
            ORDER BY pr.redemption_date DESC";
    echo json_encode($pdo->query($sql)->fetchAll());

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if (!isset($data->client_id) || !isset($data->reward_id)) {
        http_response_code(400); echo json_encode(['error' => 'client_id et reward_id requis']); exit;
    }
    $clientId = (int)$data->client_id;
    $rewardId = (int)$data->reward_id;

    // Vérifier le solde du client
    $stmtCard = $pdo->prepare("SELECT id, total_points FROM loyalty_cards WHERE client_id = ? AND status = 'active'");
    $stmtCard->execute([$clientId]);
    $card = $stmtCard->fetch();
    if (!$card) { http_response_code(400); echo json_encode(['error' => 'Pas de carte active']); exit; }

    // Vérifier la récompense
    $stmtReward = $pdo->prepare("SELECT id, title, points_required, stock, available FROM rewards WHERE id = ?");
    $stmtReward->execute([$rewardId]);
    $reward = $stmtReward->fetch();
    if (!$reward) { http_response_code(404); echo json_encode(['error' => 'Récompense non trouvée']); exit; }
    if (!$reward['available']) { http_response_code(400); echo json_encode(['error' => 'Récompense indisponible']); exit; }

    // Vérifier solde suffisant
    if ($card['total_points'] < $reward['points_required']) {
        http_response_code(400);
        echo json_encode(['error' => 'Points insuffisants', 'solde' => (int)$card['total_points'], 'requis' => (int)$reward['points_required']]);
        exit;
    }

    // Vérifier stock
    if ($reward['stock'] != -1 && $reward['stock'] <= 0) {
        http_response_code(400); echo json_encode(['error' => 'Stock épuisé']); exit;
    }

    try {
        $pdo->beginTransaction();
        // 1. Déduire les points
        $pdo->prepare("UPDATE loyalty_cards SET total_points = total_points - ? WHERE id = ?")->execute([$reward['points_required'], $card['id']]);
        // 2. Logger l'échange
        $pdo->prepare("INSERT INTO point_redemptions (client_id, reward_id, points_used) VALUES (?,?,?)")->execute([$clientId, $rewardId, $reward['points_required']]);
        // 3. Décrémenter le stock (sauf si illimité)
        if ($reward['stock'] != -1) {
            $pdo->prepare("UPDATE rewards SET stock = stock - 1 WHERE id = ?")->execute([$rewardId]);
        }
        $pdo->commit();

        $newBal = $pdo->prepare("SELECT total_points FROM loyalty_cards WHERE id = ?"); $newBal->execute([$card['id']]);
        $newBalance = (int)$newBal->fetchColumn();

        // Envoi d'email
        $stmtClient = $pdo->prepare("SELECT email, first_name FROM clients WHERE id = ?");
        $stmtClient->execute([$clientId]);
        $client = $stmtClient->fetch();
        if ($client && $client['email']) {
            $subject = "Récompense échangée avec succès !";
            $body = "Bonjour {$client['first_name']},<br><br>Félicitations ! Vous avez échangé <strong>{$reward['points_required']} points</strong> contre la récompense : <strong>{$reward['title']}</strong>.<br>Votre nouveau solde est de <strong>{$newBalance} points</strong>.<br><br>Profitez-en bien !";
            Mailer::send($client['email'], $subject, $body);
        }

        echo json_encode(['success' => true, 'message' => 'Récompense échangée avec succès', 'new_balance' => $newBalance]);
    } catch (PDOException $e) {
        $pdo->rollBack(); http_response_code(500); echo json_encode(['error' => $e->getMessage()]);
    }
} else {
    http_response_code(405); echo json_encode(['error' => 'Méthode non autorisée']);
}
