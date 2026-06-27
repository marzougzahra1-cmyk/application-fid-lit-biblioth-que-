<?php
/**
 * API Clients
 * GET    /api/clients.php          - Liste tous les clients
 * GET    /api/clients.php?id=X     - Détail d'un client
 * POST   /api/clients.php          - Créer un client
 * PUT    /api/clients.php?id=X     - Modifier un client
 * DELETE /api/clients.php?id=X     - Supprimer un client
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {

    case 'GET':
        if (isset($_GET['id'])) {
            // ── Détail d'un client ──
            $id = (int)$_GET['id'];
            
            $stmt = $pdo->prepare("
                SELECT 
                    c.id, c.first_name as prenom, c.last_name as nom,
                    c.email, c.phone as telephone, c.created_at as dateInscription,
                    lc.card_number as carteId, lc.total_points as points,
                    lc.status as carteStatut,
                    CASE 
                        WHEN lc.total_points >= 2001 THEN 'Platine'
                        WHEN lc.total_points >= 1001 THEN 'Or'
                        WHEN lc.total_points >= 501 THEN 'Argent'
                        ELSE 'Bronze'
                    END as niveau,
                    CASE WHEN lc.status = 'active' THEN 'Actif' ELSE 'Inactif' END as statut
                FROM clients c
                LEFT JOIN loyalty_cards lc ON lc.client_id = c.id
                WHERE c.id = ?
            ");
            $stmt->execute([$id]);
            $client = $stmt->fetch();
            
            if (!$client) {
                http_response_code(404);
                echo json_encode(['error' => 'Client non trouvé']);
                exit;
            }
            
            // Transactions du client
            $stmtTrans = $pdo->prepare("
                SELECT 
                    t.id,
                    CONCAT('TRX-', LPAD(t.id, 4, '0')) as reference,
                    t.client_id as clientId,
                    CONCAT(c.first_name, ' ', c.last_name) as clientNom,
                    t.transaction_date as date,
                    CASE 
                        WHEN t.transaction_type IN ('purchase', 'borrow') THEN 'Gain'
                        ELSE 'Échange'
                    END as type,
                    t.points_earned as points,
                    t.description as motif,
                    CASE t.status
                        WHEN 'completed' THEN 'Complété'
                        WHEN 'pending' THEN 'En attente'
                        WHEN 'cancelled' THEN 'Annulé'
                    END as statut
                FROM transactions t
                JOIN clients c ON c.id = t.client_id
                WHERE t.client_id = ?
                ORDER BY t.transaction_date DESC
            ");
            $stmtTrans->execute([$id]);
            $transactions = $stmtTrans->fetchAll();
            
            $client['transactions'] = $transactions;
            echo json_encode($client);
            
        } else {
            // ── Liste de tous les clients ──
            $stmt = $pdo->query("
                SELECT 
                    c.id, c.first_name as prenom, c.last_name as nom,
                    c.email, c.phone as telephone, c.created_at as dateInscription,
                    COALESCE(lc.card_number, '') as carteId,
                    COALESCE(lc.total_points, 0) as points,
                    CASE 
                        WHEN COALESCE(lc.total_points, 0) >= 2001 THEN 'Platine'
                        WHEN COALESCE(lc.total_points, 0) >= 1001 THEN 'Or'
                        WHEN COALESCE(lc.total_points, 0) >= 501 THEN 'Argent'
                        ELSE 'Bronze'
                    END as niveau,
                    CASE WHEN lc.status = 'active' THEN 'Actif' ELSE 'Inactif' END as statut
                FROM clients c
                LEFT JOIN loyalty_cards lc ON lc.client_id = c.id
                ORDER BY c.id ASC
            ");
            $clients = $stmt->fetchAll();
            echo json_encode($clients);
        }
        break;

    case 'POST':
        // ── Créer un nouveau client ──
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->prenom) || !isset($data->nom) || !isset($data->email)) {
            http_response_code(400);
            echo json_encode(['error' => 'Prénom, nom et email sont requis']);
            exit;
        }
        
        try {
            $stmt = $pdo->prepare("INSERT INTO clients (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $data->prenom,
                $data->nom,
                $data->email,
                $data->telephone ?? ''
            ]);
            
            $clientId = $pdo->lastInsertId();
            
            echo json_encode([
                'success' => true,
                'message' => 'Client créé avec succès',
                'id' => (int)$clientId
            ]);
        } catch (PDOException $e) {
            if (strpos($e->getMessage(), 'UNIQUE') !== false) {
                http_response_code(409);
                echo json_encode(['error' => 'Un client avec cet email existe déjà']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Erreur lors de la création: ' . $e->getMessage()]);
            }
        }
        break;

    case 'PUT':
        // ── Modifier un client ──
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID du client requis']);
            exit;
        }
        
        $id = (int)$_GET['id'];
        $data = json_decode(file_get_contents("php://input"));
        
        $fields = [];
        $values = [];
        
        if (isset($data->prenom)) { $fields[] = "first_name = ?"; $values[] = $data->prenom; }
        if (isset($data->nom)) { $fields[] = "last_name = ?"; $values[] = $data->nom; }
        if (isset($data->email)) { $fields[] = "email = ?"; $values[] = $data->email; }
        if (isset($data->telephone)) { $fields[] = "phone = ?"; $values[] = $data->telephone; }
        
        if (empty($fields)) {
            http_response_code(400);
            echo json_encode(['error' => 'Aucun champ à modifier']);
            exit;
        }
        
        $values[] = $id;
        $sql = "UPDATE clients SET " . implode(', ', $fields) . " WHERE id = ?";
        
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute($values);
            
            echo json_encode([
                'success' => true,
                'message' => 'Client modifié avec succès'
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Erreur lors de la modification: ' . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        // ── Supprimer un client ──
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID du client requis']);
            exit;
        }
        
        $id = (int)$_GET['id'];
        
        $stmt = $pdo->prepare("DELETE FROM clients WHERE id = ?");
        $stmt->execute([$id]);
        
        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Client non trouvé']);
        } else {
            echo json_encode([
                'success' => true,
                'message' => 'Client supprimé avec succès'
            ]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Méthode non autorisée']);
}
