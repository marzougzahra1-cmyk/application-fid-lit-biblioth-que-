<?php
/**
 * Configuration de la base de données MySQL
 * Connexion PDO centralisée pour tout le backend
 */

if (file_exists(__DIR__ . '/env.php')) {
    require_once __DIR__ . '/env.php';
}

function getDB(): PDO {
    $host    = defined('DB_HOST') ? DB_HOST : '127.0.0.1';
    $port    = defined('DB_PORT') ? DB_PORT : '3306';
    $dbname  = defined('DB_NAME') ? DB_NAME : 'biblio_fidelite';
    $user    = defined('DB_USER') ? DB_USER : 'root';
    $pass    = defined('DB_PASS') ? DB_PASS : '';

    try {
        $dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4";
        $pdo = new PDO($dsn, $user, $pass);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur de connexion à la base de données: ' . $e->getMessage()]);
        exit;
    }
}
