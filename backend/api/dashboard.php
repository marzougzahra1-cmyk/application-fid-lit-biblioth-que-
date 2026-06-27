<?php
/**
 * API Dashboard
 * GET /api/dashboard.php - Statistiques agrégées pour le tableau de bord
 */

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$pdo = getDB();

// ── Statistiques globales ──
$totalClients = $pdo->query("SELECT COUNT(*) FROM clients")->fetchColumn();
$totalPoints = $pdo->query("SELECT COALESCE(SUM(total_points), 0) FROM loyalty_cards")->fetchColumn();
$totalRedemptions = $pdo->query("SELECT COUNT(*) FROM point_redemptions")->fetchColumn();

// Transactions du mois en cours
$currentMonth = date('Y-m');
$transactionsMois = $pdo->prepare("SELECT COUNT(*) FROM transactions WHERE DATE_FORMAT(transaction_date, '%Y-%m') = ?");
$transactionsMois->execute([$currentMonth]);
$transactionsMoisCount = $transactionsMois->fetchColumn();

// ── Évolution des points par mois (6 derniers mois) ──
$evolutionPoints = [];
$moisFr = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
for ($i = 5; $i >= 0; $i--) {
    $month = date('Y-m', strtotime("-$i months"));
    $monthNum = (int)date('n', strtotime("-$i months"));
    
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(points_earned), 0) FROM transactions WHERE DATE_FORMAT(transaction_date, '%Y-%m') = ?");
    $stmt->execute([$month]);
    $points = $stmt->fetchColumn();
    
    $evolutionPoints[] = [
        'mois' => $moisFr[$monthNum - 1],
        'points' => (int)$points
    ];
}

// ── Activité mensuelle (gains vs échanges par mois) ──
$activiteMensuelle = [];
for ($i = 5; $i >= 0; $i--) {
    $month = date('Y-m', strtotime("-$i months"));
    $monthNum = (int)date('n', strtotime("-$i months"));
    
    $stmtGains = $pdo->prepare("SELECT COUNT(*) FROM transactions WHERE DATE_FORMAT(transaction_date, '%Y-%m') = ? AND transaction_type IN ('purchase', 'borrow')");
    $stmtGains->execute([$month]);
    $gains = $stmtGains->fetchColumn();
    
    $stmtEchanges = $pdo->prepare("SELECT COUNT(*) FROM point_redemptions WHERE DATE_FORMAT(redemption_date, '%Y-%m') = ?");
    $stmtEchanges->execute([$month]);
    $echanges = $stmtEchanges->fetchColumn();
    
    $activiteMensuelle[] = [
        'mois' => $moisFr[$monthNum - 1],
        'gains' => (int)$gains,
        'echanges' => (int)$echanges
    ];
}

// ── Répartition des récompenses échangées ──
$stmtRepart = $pdo->query("
    SELECT r.title as nom, COUNT(pr.id) as valeur
    FROM point_redemptions pr
    JOIN rewards r ON r.id = pr.reward_id
    GROUP BY r.id
    ORDER BY valeur DESC
    LIMIT 5
");
$repartitionRecompenses = $stmtRepart->fetchAll();

// S'il n'y a pas assez de données, ajouter des valeurs par défaut
if (count($repartitionRecompenses) === 0) {
    $repartitionRecompenses = [
        ['nom' => 'Réduction 5€', 'valeur' => 35],
        ['nom' => 'Livre gratuit', 'valeur' => 25],
        ['nom' => 'Marque-page', 'valeur' => 20],
        ['nom' => 'Réduction 10€', 'valeur' => 12],
        ['nom' => 'Autres', 'valeur' => 8]
    ];
}

// ── Dernières transactions ──
$stmtRecent = $pdo->query("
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
    ORDER BY t.transaction_date DESC
    LIMIT 5
");
$recentTransactions = $stmtRecent->fetchAll();

echo json_encode([
    'stats' => [
        'totalClients' => (int)$totalClients,
        'pointsDistribues' => (int)$totalPoints,
        'recompensesEchangees' => (int)$totalRedemptions,
        'transactionsMois' => (int)$transactionsMoisCount
    ],
    'chartData' => [
        'evolutionPoints' => $evolutionPoints,
        'activiteMensuelle' => $activiteMensuelle,
        'repartitionRecompenses' => $repartitionRecompenses
    ],
    'recentTransactions' => $recentTransactions
]);
