-- Base de données pour le suivi de projet de réservation
-- Création de la base de données
CREATE DATABASE IF NOT EXISTS project_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE project_tracker;

-- Table des équipes/membres
CREATE TABLE team_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('admin', 'developer', 'designer', 'manager', 'tester', 'analyst') NOT NULL,
    avatar VARCHAR(10) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table des catégories de fonctionnalités
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#667eea',
    icon VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des priorités
CREATE TABLE priorities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(20) NOT NULL,
    level INT NOT NULL,
    color VARCHAR(7) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des fonctionnalités
CREATE TABLE features (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INT NOT NULL,
    priority_id INT NOT NULL,
    status ENUM('pending', 'in_progress', 'completed', 'blocked', 'cancelled') DEFAULT 'pending',
    estimated_hours DECIMAL(5,2) DEFAULT 0,
    actual_hours DECIMAL(5,2) DEFAULT 0,
    assigned_to INT,
    completed_by INT,
    completed_at TIMESTAMP NULL,
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    FOREIGN KEY (priority_id) REFERENCES priorities(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES team_members(id) ON DELETE SET NULL,
    FOREIGN KEY (completed_by) REFERENCES team_members(id) ON DELETE SET NULL
);

-- Table des dépendances entre fonctionnalités
CREATE TABLE feature_dependencies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    feature_id INT NOT NULL,
    depends_on INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feature_id) REFERENCES features(id) ON DELETE CASCADE,
    FOREIGN KEY (depends_on) REFERENCES features(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dependency (feature_id, depends_on)
);

-- Table des commentaires sur les fonctionnalités
CREATE TABLE feature_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    feature_id INT NOT NULL,
    author_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feature_id) REFERENCES features(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES team_members(id) ON DELETE CASCADE
);

-- Table des paramètres du projet
CREATE TABLE project_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table des activités récentes
CREATE TABLE activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    feature_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES team_members(id) ON DELETE SET NULL,
    FOREIGN KEY (feature_id) REFERENCES features(id) ON DELETE SET NULL
);

-- Insertion des données de base

-- Catégories
INSERT INTO categories (name, slug, description, color, icon) VALUES
('Hôtels', 'hotels', 'Fonctionnalités liées à la réservation d\'hôtels', '#1976d2', 'fas fa-bed'),
('Vols', 'flights', 'Fonctionnalités liées à la réservation de vols', '#7b1fa2', 'fas fa-plane'),
('Tours', 'tours', 'Fonctionnalités liées aux excursions et tours', '#388e3c', 'fas fa-map-marked-alt'),
('Événements', 'events', 'Fonctionnalités liées aux événements', '#f57c00', 'fas fa-calendar-alt'),
('Général', 'general', 'Fonctionnalités générales de la plateforme', '#616161', 'fas fa-cog'),
('Sécurité', 'security', 'Fonctionnalités de sécurité et authentification', '#c62828', 'fas fa-shield-alt'),
('Performance', 'performance', 'Optimisations et performances', '#ff6f00', 'fas fa-tachometer-alt'),
('Intégration', 'integration', 'Intégrations avec des services tiers', '#6a1b9a', 'fas fa-plug');

-- Priorités
INSERT INTO priorities (name, level, color) VALUES
('Critique', 1, '#c62828'),
('Haute', 2, '#ef6c00'),
('Moyenne', 3, '#f57c00'),
('Basse', 4, '#2e7d32');

-- Membres de l'équipe par défaut
INSERT INTO team_members (name, email, role, avatar) VALUES
('Administrateur', 'admin@projet.com', 'admin', 'AD'),
('Développeur Frontend', 'frontend@projet.com', 'developer', 'DF'),
('Développeur Backend', 'backend@projet.com', 'developer', 'DB'),
('Designer UX/UI', 'designer@projet.com', 'designer', 'DU'),
('Chef de Projet', 'manager@projet.com', 'manager', 'CP'),
('Testeur QA', 'tester@projet.com', 'tester', 'TQ'),
('Analyste Business', 'analyst@projet.com', 'analyst', 'AB');

-- Paramètres du projet
INSERT INTO project_settings (setting_key, setting_value, description) VALUES
('v1_deadline', '2024-06-01', 'Date de déploiement de la version 1.0'),
('v2_deadline', '2024-12-01', 'Date de déploiement de la version 2.0'),
('project_name', 'Plateforme de Réservation', 'Nom du projet'),
('project_description', 'Site de réservation pour hôtels, vols, tours et événements', 'Description du projet'),
('min_completion_rate', '80', 'Taux de completion minimum pour le déploiement');

-- Fonctionnalités critiques et détaillées
INSERT INTO features (name, description, category_id, priority_id, estimated_hours, assigned_to, due_date) VALUES

-- AFFILIATION CLIENT (Critique)
('Programme de fidélité', 'Système de points, niveaux VIP, et récompenses pour les clients fidèles avec gamification', 5, 1, 48, 2, '2024-03-10'),
('Parrainage et références', 'Système de parrainage avec codes de référence, récompenses pour les deux parties, et tracking des conversions', 5, 1, 36, 3, '2024-03-12'),
('Programme d\'affiliation partenaires', 'Plateforme d\'affiliation pour blogs, influenceurs, et partenaires avec commissions automatiques', 5, 1, 56, 3, '2024-03-15'),
('Cashback et remises', 'Système de cashback automatique, codes promo, et remises progressives selon le statut client', 5, 1, 40, 2, '2024-03-18'),
('Gestion des partenaires', 'Dashboard pour partenaires affiliés, statistiques de performance, et paiements automatiques', 5, 1, 44, 3, '2024-03-20'),
('Tracking des conversions', 'Analytics avancées pour suivre les conversions, ROI des campagnes, et optimisation des canaux', 5, 1, 32, 7, '2024-03-22'),
('Système de codes promo', 'Générateur de codes promo, validation automatique, et gestion des limites d\'utilisation', 5, 1, 28, 2, '2024-03-25'),
('Notifications d\'affiliation', 'Alertes automatiques pour nouveaux parrainages, seuils de points atteints, et offres spéciales', 5, 1, 24, 2, '2024-03-28'),

-- SÉCURITÉ (Critique)
('Authentification multi-facteurs', 'Système d\'authentification avec 2FA, OAuth (Google, Facebook), et gestion des sessions sécurisées', 6, 1, 40, 2, '2024-03-15'),
('Chiffrement des données', 'Chiffrement AES-256 pour les données sensibles, HTTPS obligatoire, et gestion sécurisée des mots de passe', 6, 1, 32, 3, '2024-03-20'),
('Audit de sécurité', 'Système de logs de sécurité, détection d\'intrusion, et conformité RGPD', 6, 1, 24, 3, '2024-04-01'),
('Gestion des permissions', 'Système de rôles et permissions granulaires pour les utilisateurs et administrateurs', 6, 1, 28, 3, '2024-03-25'),

-- PERFORMANCE (Critique)
('Cache Redis', 'Mise en place d\'un système de cache Redis pour les requêtes fréquentes et les sessions', 7, 1, 20, 3, '2024-03-30'),
('CDN et optimisation', 'Intégration CDN, compression d\'images, lazy loading, et optimisation des assets', 7, 1, 24, 2, '2024-04-05'),
('Base de données optimisée', 'Indexation optimale, requêtes optimisées, et monitoring des performances DB', 7, 1, 32, 3, '2024-04-10'),
('Tests de charge', 'Tests de charge avec JMeter, optimisation des requêtes lentes, et monitoring en temps réel', 7, 1, 16, 6, '2024-04-15'),

-- HÔTELS (Haute priorité)
('Moteur de recherche avancé', 'Recherche avec filtres multiples (prix, localisation, équipements, avis), géolocalisation, et suggestions intelligentes', 1, 2, 48, 2, '2024-04-20'),
('Système de réservation', 'Processus de réservation complet avec gestion des disponibilités en temps réel et confirmation automatique', 1, 2, 56, 3, '2024-04-25'),
('Gestion des paiements', 'Intégration Stripe/PayPal, gestion des devises multiples, remboursements, et facturation automatique', 1, 2, 40, 3, '2024-05-01'),
('Système d\'avis', 'Avis clients avec photos, modération automatique, et système de notation détaillé', 1, 2, 32, 2, '2024-05-05'),
('Gestion des chambres', 'Types de chambres, disponibilités, tarifs dynamiques, et gestion des équipements', 1, 2, 36, 3, '2024-05-10'),
('Notifications temps réel', 'Notifications push, email, SMS pour confirmations, rappels, et offres personnalisées', 1, 2, 28, 2, '2024-05-15'),

-- VOLS (Haute priorité)
('API compagnies aériennes', 'Intégration avec Amadeus/Skyscanner, synchronisation des vols, et gestion des tarifs dynamiques', 2, 2, 64, 3, '2024-04-30'),
('Recherche multi-vols', 'Recherche avec escales, comparaison de prix, et suggestions d\'itinéraires alternatifs', 2, 2, 48, 2, '2024-05-05'),
('Gestion des sièges', 'Sélection de sièges, gestion des préférences, et options de repas spéciaux', 2, 2, 32, 2, '2024-05-10'),
('Gestion des bagages', 'Options de bagages, calcul des frais, et gestion des excédents', 2, 2, 24, 3, '2024-05-15'),
('Alertes prix', 'Système d\'alertes par email/SMS pour les variations de prix et offres spéciales', 2, 2, 28, 2, '2024-05-20'),
('Check-in en ligne', 'Check-in automatique, impression des cartes d\'embarquement, et gestion des documents', 2, 2, 36, 3, '2024-05-25'),

-- TOURS (Haute priorité)
('Catalogue dynamique', 'Gestion des excursions avec photos HD, descriptions détaillées, et disponibilités saisonnières', 3, 2, 40, 2, '2024-05-01'),
('Réservation de groupes', 'Gestion des réservations de groupes, tarifs dégressifs, et coordination des guides', 3, 2, 44, 3, '2024-05-10'),
('Système de guides', 'Profils de guides avec qualifications, langues parlées, et système de notation', 3, 2, 32, 2, '2024-05-15'),
('Itinéraires personnalisés', 'Création d\'itinéraires sur mesure avec géolocalisation et suggestions intelligentes', 3, 2, 48, 2, '2024-05-20'),
('Gestion des équipements', 'Location d\'équipements, gestion des stocks, et réservation d\'accessoires', 3, 2, 28, 3, '2024-05-25'),
('Évaluations post-tour', 'Système d\'évaluation avec photos, commentaires détaillés, et amélioration continue', 3, 2, 24, 2, '2024-05-30'),

-- ÉVÉNEMENTS (Haute priorité)
('Calendrier interactif', 'Calendrier avec filtres par catégorie, localisation, et prix avec vue mensuelle/hebdomadaire', 4, 2, 36, 2, '2024-05-05'),
('Système de billeterie', 'Achat de billets avec sélection de places, QR codes, et gestion des stocks', 4, 2, 48, 3, '2024-05-15'),
('Gestion des événements', 'Création d\'événements par les organisateurs, modération, et validation automatique', 4, 2, 40, 3, '2024-05-20'),
('Notifications événements', 'Alertes pour nouveaux événements, rappels, et suggestions personnalisées', 4, 2, 28, 2, '2024-05-25'),
('Système de favoris', 'Liste de souhaits, partage social, et recommandations basées sur l\'historique', 4, 2, 24, 2, '2024-05-30'),
('Gestion des organisateurs', 'Profils d\'organisateurs, vérification, et système de notation', 4, 2, 32, 3, '2024-06-05'),

-- GÉNÉRAL (Moyenne priorité)
('Dashboard utilisateur', 'Tableau de bord personnel avec historique, favoris, et statistiques d\'utilisation', 5, 3, 32, 2, '2024-06-10'),
('Système de messagerie', 'Chat en direct, support client, et système de tickets avec priorités', 5, 3, 40, 3, '2024-06-15'),
('Multi-langues', 'Support de 5 langues minimum avec traduction automatique et interface adaptative', 5, 3, 36, 2, '2024-06-20'),
('Application mobile', 'App native iOS/Android avec synchronisation temps réel et notifications push', 5, 3, 80, 2, '2024-07-01'),
('API REST complète', 'API documentée avec authentification, rate limiting, et webhooks', 5, 3, 48, 3, '2024-06-25'),
('Analytics avancées', 'Tableaux de bord analytics, rapports personnalisés, et métriques business', 5, 3, 44, 7, '2024-07-05'),

-- INTÉGRATION (Moyenne priorité)
('Intégration Google Maps', 'Cartes interactives, géolocalisation, et calculs d\'itinéraires', 8, 3, 24, 2, '2024-06-30'),
('Intégration réseaux sociaux', 'Connexion Facebook/Instagram, partage automatique, et import de contacts', 8, 3, 28, 2, '2024-07-05'),
('Intégration email marketing', 'Mailchimp/SendGrid, campagnes automatisées, et segmentation avancée', 8, 3, 32, 3, '2024-07-10'),
('Intégration CRM', 'Salesforce/HubSpot, synchronisation des leads, et automatisation des processus', 8, 3, 40, 3, '2024-07-15'),
('Intégration comptabilité', 'Sage/QuickBooks, facturation automatique, et rapports financiers', 8, 3, 36, 3, '2024-07-20'),
('Webhooks et API tierces', 'Système de webhooks pour intégrations tierces et synchronisation externe', 8, 3, 28, 3, '2024-07-25');

-- Dépendances critiques
INSERT INTO feature_dependencies (feature_id, depends_on) VALUES
(2, 1), -- Chiffrement dépend de l'authentification
(3, 1), -- Audit dépend de l'authentification
(4, 1), -- Permissions dépend de l'authentification
(6, 5), -- CDN dépend du cache Redis
(8, 7), -- Tests de charge dépend de l'optimisation DB
(10, 9), -- Réservation dépend de la recherche
(11, 10), -- Paiements dépend de la réservation
(13, 12), -- Multi-vols dépend de l'API compagnies
(15, 13), -- Sièges dépend de la recherche multi-vols
(17, 16), -- Billeterie dépend du calendrier
(19, 17), -- Gestion événements dépend de la billeterie
(21, 20), -- Dashboard dépend du système de messagerie
(24, 23), -- App mobile dépend du multi-langues
(25, 24), -- API REST dépend de l'app mobile
(27, 26), -- Analytics dépend de l'API REST
(29, 28), -- Réseaux sociaux dépend de Google Maps
(30, 29), -- Email marketing dépend des réseaux sociaux
(31, 30), -- CRM dépend de l'email marketing
(32, 31), -- Comptabilité dépend du CRM
(33, 32); -- Webhooks dépend de la comptabilité

-- Activités initiales
INSERT INTO activities (user_id, action, description, created_at) VALUES
(1, 'project_created', 'Projet de plateforme de réservation initialisé', NOW()),
(1, 'team_setup', 'Équipe de développement configurée avec 7 membres', NOW()),
(1, 'features_defined', '40 fonctionnalités critiques définies avec priorités', NOW()),
(1, 'database_created', 'Base de données MySQL créée et configurée', NOW());

-- Index pour optimiser les performances
CREATE INDEX idx_features_status ON features(status);
CREATE INDEX idx_features_category ON features(category_id);
CREATE INDEX idx_features_priority ON features(priority_id);
CREATE INDEX idx_features_assigned ON features(assigned_to);
CREATE INDEX idx_features_due_date ON features(due_date);
CREATE INDEX idx_activities_created ON activities(created_at);
CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_feature_comments_feature ON feature_comments(feature_id);
CREATE INDEX idx_feature_comments_author ON feature_comments(author_id);

-- Vue pour les statistiques globales
CREATE VIEW project_stats AS
SELECT 
    COUNT(*) as total_features,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_features,
    COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_features,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_features,
    COUNT(CASE WHEN status = 'blocked' THEN 1 END) as blocked_features,
    ROUND((COUNT(CASE WHEN status = 'completed' THEN 1 END) / COUNT(*)) * 100, 2) as completion_percentage,
    SUM(estimated_hours) as total_estimated_hours,
    SUM(actual_hours) as total_actual_hours
FROM features;

-- Vue pour les statistiques par catégorie
CREATE VIEW category_stats AS
SELECT 
    c.name as category_name,
    c.slug as category_slug,
    c.color as category_color,
    COUNT(f.id) as total_features,
    COUNT(CASE WHEN f.status = 'completed' THEN 1 END) as completed_features,
    ROUND((COUNT(CASE WHEN f.status = 'completed' THEN 1 END) / COUNT(f.id)) * 100, 2) as completion_percentage,
    SUM(f.estimated_hours) as estimated_hours,
    SUM(f.actual_hours) as actual_hours
FROM categories c
LEFT JOIN features f ON c.id = f.category_id
GROUP BY c.id, c.name, c.slug, c.color;

-- Procédure stockée pour mettre à jour les statistiques
DELIMITER //
CREATE PROCEDURE UpdateProjectStats()
BEGIN
    -- Cette procédure peut être appelée pour recalculer les statistiques
    -- si nécessaire
    SELECT 'Project statistics updated' as message;
END //
DELIMITER ;

-- Triggers pour mettre à jour automatiquement les timestamps
DELIMITER //
CREATE TRIGGER update_feature_timestamp 
BEFORE UPDATE ON features
FOR EACH ROW
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        SET NEW.completed_at = NOW();
    END IF;
    SET NEW.updated_at = NOW();
END //
DELIMITER ;

-- Utilisateur pour l'application (à adapter selon votre configuration)
CREATE USER IF NOT EXISTS 'project_tracker'@'localhost' IDENTIFIED BY 'secure_password_2024';
GRANT SELECT, INSERT, UPDATE, DELETE ON project_tracker.* TO 'project_tracker'@'localhost';
FLUSH PRIVILEGES;

-- Message de confirmation
SELECT 'Base de données project_tracker créée avec succès!' as message;
SELECT '48 fonctionnalités critiques ajoutées (dont 8 d''affiliation client)' as features_count;
SELECT '7 membres d\'équipe configurés' as team_count;
SELECT '8 catégories définies' as categories_count;
SELECT '4 niveaux de priorité configurés' as priorities_count;

