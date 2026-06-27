<?php
/**
 * API Cartes de Fidélité
 * GET    /api/cards.php          - Liste toutes les cartes
 * POST   /api/cards.php          - Créer une carte pour un client
 * PUT    /api/cards.php?id=X     - Activer/Désactiver une carte
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {

    case 'GET':
        // ── Liste de toutes les cartes ──
        $stmt = $pdo->query("
            SELECT 
                lc.id, lc.card_number as numero, lc.client_id as clientId,
                lc.issued_date as dateCreation, lc.total_points as points,
                CASE lc.status WHEN 'active' THEN 'Active' ELSE 'Désactivée' END as statut,
                c.first_name as clientPrenom, c.last_name as clientNom, c.email as clientEmail
            FROM loyalty_cards lc
            JOIN clients c ON c.id = lc.client_id
            ORDER BY lc.id ASC
        ");
        $cards = $stmt->fetchAll();
        echo json_encode($cards);
        break;

    case 'POST':
        // ── Créer une nouvelle carte ──
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->clientId)) {
            http_response_code(400);
            echo json_encode(['error' => 'ID du client requis']);
            exit;
        }
        
        $clientId = (int)$data->clientId;
        
        // Vérifier que le client existe
        $stmtCheck = $pdo->prepare("SELECT id FROM clients WHERE id = ?");
        $stmtCheck->execute([$clientId]);
        if (!$stmtCheck->fetch()) {
            http_response_code(404);
            echo json_encode(['error' => 'Client non trouvé']);
            exit;
        }
        
        // Vérifier que le client n'a pas déjà une carte
        $stmtExists = $pdo->prepare("SELECT id FROM loyalty_cards WHERE client_id = ?");
        $stmtExists->execute([$clientId]);
        if ($stmtExists->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Ce client possède déjà une carte de fidélité']);
            exit;
        }
        
        // Générer le numéro de carte
        $year = date('Y');
        $stmtMax = $pdo->query("SELECT COUNT(*) + 1 as next_num FROM loyalty_cards");
        $nextNum = $stmtMax->fetchColumn();
        $cardNumber = "LIB-$year-" . str_pad($nextNum, 3, '0', STR_PAD_LEFT);
        
        try {
            $stmt = $pdo->prepare("INSERT INTO loyalty_cards (client_id, card_number, total_points) VALUES (?, ?, 0)");
            $stmt->execute([$clientId, $cardNumber]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Carte de fidélité créée avec succès',
                'cardNumber' => $cardNumber
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Erreur lors de la création: ' . $e->getMessage()]);
        }
        break;

    case 'PUT':
        // ── Activer/Désactiver une carte ──
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID de la carte requis']);
            exit;
        }
        
        $id = (int)$_GET['id'];
        $data = json_decode(file_get_contents("php://input"));
        
        $newStatus = (isset($data->status) && $data->status === 'active') ? 'active' : 'inactive';
        
        $stmt = $pdo->prepare("UPDATE loyalty_cards SET status = ? WHERE id = ?");
        $stmt->execute([$newStatus, $id]);
        
        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Carte non trouvée']);
        } else {
            echo json_encode([
                'success' => true,
                'message' => $newStatus === 'active' ? 'Carte réactivée' : 'Carte désactivée'
            ]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Méthode non autorisée']);
}
