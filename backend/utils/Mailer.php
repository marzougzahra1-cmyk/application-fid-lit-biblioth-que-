<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/PHPMailer/src/Exception.php';
require_once __DIR__ . '/PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/src/SMTP.php';
require_once __DIR__ . '/../config/db.php';
if (file_exists(__DIR__ . '/../config/env.php')) {
    require_once __DIR__ . '/../config/env.php';
}

class Mailer {
    public static function send($to, $subject, $body, $isHtml = true) {
        $mail = new PHPMailer(true);
        try {
            // Configuration du serveur SMTP Brevo
            $mail->isSMTP();
            $mail->Host       = 'smtp-relay.brevo.com';
            $mail->SMTPAuth   = true;
            $mail->Username   = defined('SMTP_USER') ? SMTP_USER : '';
            $mail->Password   = defined('SMTP_PASS') ? SMTP_PASS : '';
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port       = 587;
            $mail->CharSet    = 'UTF-8';

            // Récupération des paramètres de l'entreprise
            $pdo = getDB();
            $stmt = $pdo->query("SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('company_email', 'company_name')");
            $settings = [];
            while ($row = $stmt->fetch()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }
            $fromEmail = $settings['company_email'] ?? 'contact@bibliotheque.fr';
            $fromName = $settings['company_name'] ?? 'Bibliothèque Municipale';

            // Expéditeur
            $mail->setFrom($fromEmail, $fromName);
            
            // Destinataire
            $mail->addAddress($to);

            // Contenu
            $mail->isHTML($isHtml);
            $mail->Subject = $subject;
            $mail->Body    = $body;
            $mail->AltBody = strip_tags($body);

            $mail->send();
            return true;
        } catch (Exception $e) {
            error_log("L'email n'a pas pu être envoyé. Erreur Mailer: {$mail->ErrorInfo}");
            return false;
        }
    }
}
