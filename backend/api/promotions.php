<?php
/**
 * API Promotions
 * POST /api/promotions.php - Envoyer une promotion par email
 */
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../utils/Mailer.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($method === 'GET') {
    try {
        $stmt = $pdo->query("SELECT * FROM promotions ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur lors de la récupération de l\'historique: ' . $e->getMessage()]);
    }
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->title) || !isset($data->message) || !isset($data->startDate) || !isset($data->endDate)) {
    http_response_code(400);
    echo json_encode(['error' => 'Tous les champs sont requis']);
    exit;
}

$title = $data->title;
$message = nl2br(htmlspecialchars($data->message));
$startDate = date('Y-m-d', strtotime($data->startDate));
$endDate = date('Y-m-d', strtotime($data->endDate));

try {
    // Récupérer tous les clients qui ont une adresse email
    $stmt = $pdo->query("SELECT first_name, email FROM clients WHERE email IS NOT NULL AND email != ''");
    $clients = $stmt->fetchAll();

    $successCount = 0;
    $errorsCount = 0;

    foreach ($clients as $client) {
        $subject = "Nouvelle Promotion : " . $title;
        $body = "
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                <h2 style='color: #1e3a8a;'>Bonjour {$client['first_name']},</h2>
                <p>Nous avons une offre spéciale pour vous !</p>
                <div style='background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;'>
                    <h3 style='margin-top: 0; color: #3b82f6;'>{$title}</h3>
                    <p>{$message}</p>
                    <p style='margin-bottom: 0;'><strong>Valable du " . date('d/m/Y', strtotime($startDate)) . " au " . date('d/m/Y', strtotime($endDate)) . "</strong></p>
                </div>
                <p>À très bientôt dans notre bibliothèque !</p>
            </div>
        ";

        if (Mailer::send($client['email'], $subject, $body)) {
            $successCount++;
        } else {
            $errorsCount++;
        }
    }

    // Sauvegarder dans l'historique
    $stmtHistory = $pdo->prepare("INSERT INTO promotions (title, message, start_date, end_date, sent_count, failed_count) VALUES (?, ?, ?, ?, ?, ?)");
    $stmtHistory->execute([$title, $message, $startDate, $endDate, $successCount, $errorsCount]);

    echo json_encode([
        'success' => true, 
        'message' => 'Campagne promotionnelle terminée',
        'details' => [
            'sent' => $successCount,
            'failed' => $errorsCount
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de la récupération des clients: ' . $e->getMessage()]);
}
