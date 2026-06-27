# 📚 Bibliothèque - Système de Gestion de Fidélité 

Bienvenue dans le dépôt du projet  pour la gestion de la fidélité en bibliothèque. Ce système complet (Full-Stack) permet aux bibliothécaires de gérer les membres, d'attribuer des points de fidélité lors des emprunts/achats, et de proposer un catalogue de récompenses interactif.

---

## 🏗️ Architecture du Système

L'application est découpée en deux grandes parties : un frontend interactif en React et une API REST légère en PHP vanilla.

```mermaid
graph TD
    Client(("Utilisateur / Bibliothécaire")) -->|"Navigue sur"| UI["Frontend: React + Vite + Tailwind"]
    UI -->|"Requêtes HTTP (REST)"| API["Backend: PHP Vanilla API"]
    API -->|"Requêtes PDO"| DB[("Base de données SQLite")]
    
    style UI fill:#61DAFB,stroke:#333,stroke-width:2px,color:#000
    style API fill:#777BB4,stroke:#333,stroke-width:2px,color:#FFF
    style DB fill:#003B57,stroke:#333,stroke-width:2px,color:#FFF
```

---

## 🗄️ Architecture de la Base de Données

Le système utilise une base de données relationnelle locale (SQLite) pour une portabilité maximale et une installation sans configuration serveur lourde.

```mermaid
erDiagram
    USERS {
        int id PK "Identifiant auto-incrémenté"
        string username "Nom d'utilisateur"
        string password_hash "Mot de passe chiffré"
    }
    CLIENTS {
        int id PK "Identifiant du client"
        string first_name "Prénom"
        string last_name "Nom"
        string email "Adresse email unique"
        string phone "Numéro de téléphone"
        timestamp created_at "Date de création"
    }
    CARDS {
        int id PK "Identifiant de la carte"
        int client_id FK "Référence au client"
        string card_number "Numéro unique de la carte (ex: LIB-2023-XXXX)"
        string status "Statut (active/inactive)"
        timestamp issued_at "Date de délivrance"
    }
    TRANSACTIONS {
        int id PK "Identifiant de la transaction"
        int client_id FK "Référence au client"
        string transaction_type "Type (borrow_book, purchase, etc.)"
        decimal amount "Montant éventuel"
        int points_awarded "Points gagnés"
        timestamp transaction_date "Date de la transaction"
    }
    REWARDS {
        int id PK "Identifiant de la récompense"
        string title "Titre / Nom"
        int points_required "Points nécessaires"
        string description "Description détaillée"
        string image "Lien de l'image"
        boolean available "Disponibilité"
        int stock "Quantité restante"
    }
    POINT_REDEMPTIONS {
        int id PK "Identifiant de l'échange"
        int client_id FK "Référence au client"
        int reward_id FK "Référence à la récompense"
        int points_used "Points déduits"
        timestamp redemption_date "Date de l'échange"
    }

    CLIENTS ||--o| CARDS : "possède une"
    CLIENTS ||--o{ TRANSACTIONS : "génère des"
    CLIENTS ||--o{ POINT_REDEMPTIONS : "effectue des"
    REWARDS ||--o{ POINT_REDEMPTIONS : "fait l'objet de"
```

---

## ✨ Fonctionnalités Principales

1. **📊 Tableau de bord interactif** : Vue d'ensemble des statistiques (clients actifs, points distribués, récompenses réclamées).
2. **👥 Gestion des Clients** : Opérations CRUD complètes sur les membres de la bibliothèque.
3. **💳 Cartes de Fidélité** : Génération de numéros uniques et activation/désactivation des cartes en un clic.
4. **🔄 Transactions Automatisées** : Calcul automatique des points (ex: 10€ dépensés = 1 point, 1 livre emprunté = 1 point).
5. **🎁 Catalogue de Récompenses** : Gestion du stock et des points requis. L'interface empêche les clients d'échanger des récompenses s'ils n'ont pas suffisamment de points.
6. **⚙️ Paramètres du système** : Configuration de la bibliothèque et des règles de fidélité persistante localement.

---

## 🛠️ Technologies Utilisées

*   **Frontend :** React 18, TypeScript, Tailwind CSS, Lucide Icons, Vite.
*   **Backend :** PHP 8 (Vanilla, aucun framework), PDO.
*   **Base de données :** SQLite (Fichier `.sqlite` généré automatiquement).

---

## 🚀 Installation & Lancement Rapide

Ce projet a été conçu pour être lancé localement le plus simplement possible.

### 1. Démarrer le Backend (API PHP)
Ouvrez un terminal dans le dossier racine du projet et tapez la commande suivante pour lancer le serveur PHP de développement :
```bash
cd backend
php -S localhost:8000
```
*(Le script `backend/config/init_db.php` créera automatiquement la base de données SQLite avec des données de test marocaines si elle n'existe pas).*

### 2. Démarrer le Frontend (React)
Ouvrez un second terminal dans le dossier du frontend et lancez l'application React :
```bash
cd "Interface application fidélité bibliothèque"
npm install
npm run dev
```

Ouvrez ensuite votre navigateur sur `http://localhost:5173`.  
**Identifiants par défaut :** 
* **Utilisateur :** `admin`
* **Mot de passe :** `admin123`

---
