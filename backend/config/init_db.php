<?php
/**
 * Script d'initialisation de la base de données MySQL
 * Crée les tables et insère les données de démonstration
 * Usage: php init_db.php
 */

require_once __DIR__ . '/db.php';

$pdo = getDB();

echo "🔧 Initialisation de la base de données MySQL...\n";

// =============================================
// 1. Création des tables
// =============================================

$pdo->exec("
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'users' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS settings (
        setting_key VARCHAR(100) PRIMARY KEY,
        setting_value TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'settings' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS clients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'clients' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS loyalty_cards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        card_number VARCHAR(50) UNIQUE NOT NULL,
        total_points INT DEFAULT 0,
        status ENUM('active', 'inactive') DEFAULT 'active',
        issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'loyalty_cards' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        transaction_type ENUM('borrow', 'purchase', 'return') NOT NULL,
        amount DECIMAL(10, 2) DEFAULT 0.00,
        points_earned INT DEFAULT 0,
        description TEXT,
        transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status ENUM('completed', 'pending', 'cancelled') DEFAULT 'completed',
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'transactions' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS rewards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        points_required INT NOT NULL,
        description TEXT,
        image VARCHAR(255) DEFAULT '',
        available TINYINT(1) DEFAULT 1,
        stock INT DEFAULT -1
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'rewards' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS point_redemptions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        reward_id INT NOT NULL,
        points_used INT NOT NULL,
        redemption_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
        FOREIGN KEY (reward_id) REFERENCES rewards(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'point_redemptions' créée\n";

$pdo->exec("
    CREATE TABLE IF NOT EXISTS promotions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        message TEXT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        sent_count INT DEFAULT 0,
        failed_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");
echo "✅ Table 'promotions' créée\n";

// =============================================
// 2. Données de démonstration (seed)
// =============================================

// Admin par défaut (mot de passe: admin123)
$adminHash = password_hash('admin123', PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT IGNORE INTO users (username, password_hash) VALUES (?, ?)");
$stmt->execute(['admin', $adminHash]);
echo "✅ Administrateur créé (admin / admin123)\n";

// Paramètres par défaut
$settings = [
    'company_name'    => 'Bibliothèque Municipale',
    'company_email'   => 'contact@bibliotheque.fr',
    'company_phone'   => '01 23 45 67 89',
    'company_address' => '12 Rue de la Culture, 75000 Paris',
    'company_website' => 'https://www.bibliotheque.fr',
    'company_desc'    => 'Bibliothèque et centre culturel au service de la communauté'
];

$stmtSetting = $pdo->prepare("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)");
foreach ($settings as $key => $value) {
    $stmtSetting->execute([$key, $value]);
}
echo "✅ Paramètres insérés\n";

// Clients
$clients = [
    ['Fatima', 'Zahra', 'fatima.zahra@email.com', '06 12 34 56 78'],
    ['Youssef', 'Alaoui', 'youssef.alaoui@email.com', '06 23 45 67 89'],
    ['Khadija', 'Bennani', 'khadija.bennani@email.com', '06 34 56 78 90'],
    ['Omar', 'Amrani', 'omar.amrani@email.com', '06 45 67 89 01'],
    ['Salma', 'Chraibi', 'salma.chraibi@email.com', '06 56 78 90 12'],
    ['Amine', 'El Fassi', 'amine.elfassi@email.com', '06 67 89 01 23'],
    ['Nour', 'Tazi', 'nour.tazi@email.com', '06 78 90 12 34'],
    ['Hassan', 'Benjelloun', 'hassan.benjelloun@email.com', '06 89 01 23 45'],
];

$stmtClient = $pdo->prepare("INSERT IGNORE INTO clients (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)");
foreach ($clients as $c) {
    $stmtClient->execute($c);
}
echo "✅ " . count($clients) . " clients créés\n";

// Cartes de fidélité
$cards = [
    [1, 'LIB-2024-001', 1250],
    [2, 'LIB-2024-002', 850],
    [3, 'LIB-2024-003', 2100],
    [4, 'LIB-2024-004', 350],
    [5, 'LIB-2024-005', 920],
    [6, 'LIB-2024-006', 480],
    [7, 'LIB-2024-007', 1600],
    [8, 'LIB-2024-008', 200],
];

$stmtCard = $pdo->prepare("INSERT IGNORE INTO loyalty_cards (client_id, card_number, total_points) VALUES (?, ?, ?)");
foreach ($cards as $card) {
    $stmtCard->execute($card);
}
echo "✅ " . count($cards) . " cartes de fidélité créées\n";

// Transactions
$transactions = [
    [1, 'purchase', 50.00,  5,  'Achat de livres', 'completed'],
    [3, 'purchase', 120.00, 12, 'Achat de livres et fournitures', 'completed'],
    [2, 'borrow',   0.00,   2,  'Emprunt de 2 livres', 'completed'],
    [5, 'purchase', 35.00,  3,  'Achat de livres', 'completed'],
    [1, 'borrow',   0.00,   1,  'Emprunt de 1 livre', 'completed'],
    [4, 'purchase', 80.00,  8,  'Achat de romans', 'completed'],
    [3, 'borrow',   0.00,   3,  'Emprunt de 3 livres', 'completed'],
    [6, 'purchase', 45.00,  4,  'Achat de manuels', 'completed'],
    [7, 'purchase', 200.00, 20, 'Achat collection complète', 'completed'],
    [2, 'purchase', 25.00,  2,  'Achat de magazines', 'completed'],
    [8, 'borrow',   0.00,   1,  'Emprunt de 1 livre', 'completed'],
    [1, 'purchase', 90.00,  9,  'Achat de livres scolaires', 'completed'],
    [5, 'purchase', 60.00,  6,  'Achat de BD', 'completed'],
    [4, 'return',   0.00,   0,  'Retour de 2 livres', 'completed'],
    [3, 'purchase', 150.00, 15, 'Achat encyclopédie', 'completed'],
];

$stmtTrans = $pdo->prepare("INSERT INTO transactions (client_id, transaction_type, amount, points_earned, description, status) VALUES (?, ?, ?, ?, ?, ?)");
foreach ($transactions as $t) {
    $stmtTrans->execute($t);
}
echo "✅ " . count($transactions) . " transactions créées\n";

// Récompenses
$rewards = [
    ['Réduction 5€',        100, "Bénéficiez d'une réduction de 5€ sur votre prochain achat", 'https://images.unsplash.com/photo-1607827448387-a67db1383b59?w=400', 1, 50],
    ['Livre gratuit',       200, "Un livre de votre choix jusqu'à 15€", 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400', 1, 30],
    ['Marque-page premium',  50, 'Un magnifique marque-page en cuir', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', 1, 100],
    ['Réduction 10€',       180, 'Réduction de 10€ sur votre prochain achat', 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400', 1, 40],
    ['Tote bag exclusif',   150, 'Sac en toile avec le logo de la bibliothèque', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400', 1, 25],
    ['Abonnement 1 mois',   300, 'Emprunts illimités pendant 1 mois', 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400', 1, 20],
];

$stmtReward = $pdo->prepare("INSERT IGNORE INTO rewards (title, points_required, description, image, available, stock) VALUES (?, ?, ?, ?, ?, ?)");
foreach ($rewards as $r) {
    $stmtReward->execute($r);
}
echo "✅ " . count($rewards) . " récompenses créées\n";

// Échanges de récompenses
$redemptions = [
    [1, 3, 50],   // Fatima → Marque-page premium
    [3, 1, 100],  // Khadija → Réduction 5€
    [7, 2, 200],  // Nour → Livre gratuit
];

$stmtRedeem = $pdo->prepare("INSERT INTO point_redemptions (client_id, reward_id, points_used) VALUES (?, ?, ?)");
foreach ($redemptions as $r) {
    $stmtRedeem->execute($r);
}
echo "✅ " . count($redemptions) . " échanges de récompenses créés\n";

echo "\n🎉 Base de données MySQL initialisée avec succès !\n";
