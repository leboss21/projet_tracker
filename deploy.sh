#!/bin/bash

# Script de déploiement automatique pour Project Tracker
# Usage: ./deploy.sh [environnement]

set -e  # Arrêter en cas d'erreur

# Configuration
ENVIRONMENT=${1:-"development"}
PROJECT_NAME="Project Tracker"
BACKUP_DIR="backups"
LOG_FILE="deploy.log"

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour logger
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a $LOG_FILE
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a $LOG_FILE
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a $LOG_FILE
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a $LOG_FILE
}

# Vérification des prérequis
check_prerequisites() {
    log "Vérification des prérequis..."
    
    # Vérifier PHP
    if ! command -v php &> /dev/null; then
        error "PHP n'est pas installé"
    fi
    
    PHP_VERSION=$(php -r "echo PHP_VERSION;")
    log "PHP version: $PHP_VERSION"
    
    # Vérifier MySQL
    if ! command -v mysql &> /dev/null; then
        error "MySQL n'est pas installé"
    fi
    
    # Vérifier les extensions PHP
    if ! php -m | grep -q "pdo_mysql"; then
        error "Extension PDO MySQL manquante"
    fi
    
    success "Prérequis vérifiés"
}

# Création de la sauvegarde
create_backup() {
    log "Création d'une sauvegarde..."
    
    if [ ! -d "$BACKUP_DIR" ]; then
        mkdir -p "$BACKUP_DIR"
    fi
    
    BACKUP_FILE="$BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S).sql"
    
    # Sauvegarde de la base de données (si elle existe)
    if mysql -u root -p -e "USE project_tracker;" 2>/dev/null; then
        mysqldump -u root -p project_tracker > "$BACKUP_FILE" 2>/dev/null || warning "Impossible de créer la sauvegarde"
        success "Sauvegarde créée: $BACKUP_FILE"
    else
        log "Base de données n'existe pas encore, pas de sauvegarde nécessaire"
    fi
}

# Configuration de la base de données
setup_database() {
    log "Configuration de la base de données..."
    
    # Demander les informations de connexion
    read -p "Nom d'utilisateur MySQL (root): " DB_USER
    DB_USER=${DB_USER:-root}
    
    read -s -p "Mot de passe MySQL: " DB_PASS
    echo
    
    # Créer la base de données
    mysql -u "$DB_USER" -p"$DB_PASS" -e "CREATE DATABASE IF NOT EXISTS project_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" || error "Impossible de créer la base de données"
    
    # Créer l'utilisateur de l'application
    mysql -u "$DB_USER" -p"$DB_PASS" -e "CREATE USER IF NOT EXISTS 'project_tracker'@'localhost' IDENTIFIED BY 'secure_password_2024';" || warning "Utilisateur existe déjà"
    mysql -u "$DB_USER" -p"$DB_PASS" -e "GRANT ALL PRIVILEGES ON project_tracker.* TO 'project_tracker'@'localhost';" || error "Impossible d'accorder les privilèges"
    mysql -u "$DB_USER" -p"$DB_PASS" -e "FLUSH PRIVILEGES;" || error "Impossible de rafraîchir les privilèges"
    
    # Importer le schéma
    mysql -u "$DB_USER" -p"$DB_PASS" project_tracker < database.sql || error "Impossible d'importer le schéma"
    
    success "Base de données configurée"
}

# Configuration des permissions
setup_permissions() {
    log "Configuration des permissions..."
    
    # Permissions pour les fichiers
    chmod 755 . 2>/dev/null || warning "Impossible de modifier les permissions du répertoire"
    chmod 644 *.php *.html *.css *.js 2>/dev/null || warning "Impossible de modifier les permissions des fichiers"
    chmod 600 config.php 2>/dev/null || warning "Impossible de sécuriser config.php"
    
    # Permissions pour les dossiers
    chmod 755 backups 2>/dev/null || warning "Impossible de modifier les permissions du dossier backups"
    
    success "Permissions configurées"
}

# Test de l'installation
test_installation() {
    log "Test de l'installation..."
    
    # Test de connexion à la base de données
    if php -r "
        try {
            \$pdo = new PDO('mysql:host=localhost;dbname=project_tracker', 'project_tracker', 'secure_password_2024');
            echo 'Connexion DB: OK\n';
        } catch (Exception \$e) {
            echo 'Connexion DB: ERREUR\n';
            exit(1);
        }
    "; then
        success "Test de base de données réussi"
    else
        error "Test de base de données échoué"
    fi
    
    # Test des fichiers essentiels
    ESSENTIAL_FILES=("index.html" "api.php" "styles.css" "script.js" "config.php")
    for file in "${ESSENTIAL_FILES[@]}"; do
        if [ -f "$file" ]; then
            success "Fichier $file présent"
        else
            error "Fichier $file manquant"
        fi
    done
}

# Configuration du serveur web
setup_webserver() {
    log "Configuration du serveur web..."
    
    # Vérifier Apache
    if command -v apache2 &> /dev/null; then
        log "Apache détecté"
        
        # Activer mod_rewrite
        if command -v a2enmod &> /dev/null; then
            a2enmod rewrite 2>/dev/null || warning "Impossible d'activer mod_rewrite"
            a2enmod headers 2>/dev/null || warning "Impossible d'activer mod_headers"
        fi
        
        # Redémarrer Apache
        if command -v systemctl &> /dev/null; then
            systemctl reload apache2 2>/dev/null || warning "Impossible de recharger Apache"
        fi
        
    elif command -v nginx &> /dev/null; then
        log "Nginx détecté"
        warning "Configuration Nginx manuelle requise"
        
    else
        warning "Aucun serveur web détecté"
    fi
    
    success "Configuration du serveur web terminée"
}

# Optimisation des performances
optimize_performance() {
    log "Optimisation des performances..."
    
    # Compression des fichiers CSS/JS (si disponible)
    if command -v gzip &> /dev/null; then
        gzip -k styles.css script.js 2>/dev/null || warning "Impossible de compresser les fichiers"
    fi
    
    # Cache des fichiers statiques
    if [ -f ".htaccess" ]; then
        log "Configuration du cache activée"
    fi
    
    success "Optimisation terminée"
}

# Configuration de la sécurité
setup_security() {
    log "Configuration de la sécurité..."
    
    # Générer une clé secrète
    SECRET_KEY=$(openssl rand -hex 32 2>/dev/null || echo "fallback_secret_key_$(date +%s)")
    
    # Mettre à jour config.php avec la clé secrète
    if [ -f "config.php" ]; then
        sed -i "s/JWT_SECRET', '.*'/JWT_SECRET', '$SECRET_KEY'/" config.php 2>/dev/null || warning "Impossible de mettre à jour la clé secrète"
    fi
    
    # Sécuriser les fichiers sensibles
    chmod 600 config.php database.sql 2>/dev/null || warning "Impossible de sécuriser les fichiers"
    
    success "Sécurité configurée"
}

# Affichage des informations finales
show_final_info() {
    echo
    echo "🎉 Déploiement terminé avec succès!"
    echo "=================================="
    echo
    echo "📋 Informations importantes:"
    echo "- URL: http://$(hostname -I | awk '{print $1}')/"
    echo "- Base de données: project_tracker"
    echo "- Utilisateur DB: project_tracker"
    echo "- Mot de passe DB: secure_password_2024"
    echo
    echo "🔧 Prochaines étapes:"
    echo "1. Changez le mot de passe de la base de données"
    echo "2. Configurez HTTPS en production"
    echo "3. Testez l'application"
    echo "4. Configurez les sauvegardes automatiques"
    echo
    echo "📚 Documentation: README.md"
    echo "🧪 Test: php test.php"
    echo "💾 Sauvegarde: php backup.php"
    echo
    echo "Bon développement! 🚀"
}

# Fonction principale
main() {
    echo "🚀 Déploiement de $PROJECT_NAME"
    echo "================================"
    echo "Environnement: $ENVIRONMENT"
    echo "Date: $(date)"
    echo
    
    # Créer le fichier de log
    echo "Déploiement démarré le $(date)" > $LOG_FILE
    
    # Étapes de déploiement
    check_prerequisites
    create_backup
    setup_database
    setup_permissions
    setup_webserver
    setup_security
    optimize_performance
    test_installation
    show_final_info
    
    success "Déploiement complet terminé!"
}

# Exécution du script
main "$@"

