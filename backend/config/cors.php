<?php
/**
 * Configuration CORS pour permettre les requêtes depuis le frontend React (Vite)
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Gérer les requêtes preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ── Gestion globale des erreurs ──
// Capturer toutes les exceptions non gérées
set_exception_handler(function($e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Erreur Serveur Interne',
        'message' => $e->getMessage(),
        'file' => $e->getFile(),
        'line' => $e->getLine()
    ]);
    exit();
});

// Capturer toutes les erreurs PHP classiques (warnings, fatals transformés, etc.)
set_error_handler(function($severity, $message, $file, $line) {
    if (!(error_reporting() & $severity)) {
        return; // Ce niveau d'erreur n'est pas rapporté
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});
