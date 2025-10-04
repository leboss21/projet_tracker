<?php
/**
 * Script de déploiement automatique pour le Project Tracker
 * Ce script configure automatiquement l'environnement et la base de données
 */

// Configuration
$config = [
    'db_host' => 'localhost',
    'db_name' => 'project_tracker',
    'db_user' => 'project_tracker',
    'db_pass' => 'secure_password_2024',
    'admin_email' => 'admin@projet.com',
    'project_name' => 'Plateforme de Réservation',
    'v1_deadline' => '2024-06-01',
    'v2_deadline' => '2024-12-01'
];

echo "🚀 Déploiement du Project Tracker\n";
echo "================================\n\n";

// Vérifier les prérequis
echo "📋 Vérification des prérequis...\n";

// Vérifier PHP
if (version_compare(PHP_VERSION, '7.4.0', '<')) {
    die("❌ PHP 7.4+ requis. Version actuelle: " . PHP_VERSION . "\n");
}
echo "✅ PHP " . PHP_VERSION . " détecté\n";

// Vérifier l'extension PDO MySQL
if (!extension_loaded('pdo_mysql')) {
    die("❌ Extension PDO MySQL requise\n");
}
echo "✅ Extension PDO MySQL disponible\n";

// Vérifier les permissions d'écriture
if (!is_writable('.')) {
    die("❌ Permissions d'écriture requises dans le répertoire courant\n");
}
echo "✅ Permissions d'écriture OK\n";

echo "\n";

// Créer le fichier de configuration
echo "⚙️  Création du fichier de configuration...\n";

$configContent = "<?php
// Configuration de la base de données
define('DB_HOST', '{$config['db_host']}');
define('DB_NAME', '{$config['db_name']}');
define('DB_USER', '{$config['db_user']}');
define('DB_PASS', '{$config['db_pass']}');

// Configuration du projet
define('PROJECT_NAME', '{$config['project_name']}');
define('ADMIN_EMAIL', '{$config['admin_email']}');
define('V1_DEADLINE', '{$config['v1_deadline']}');
define('V2_DEADLINE', '{$config['v2_deadline']}');

// Configuration de sécurité
define('JWT_SECRET', '" . bin2hex(random_bytes(32)) . "');
define('SESSION_TIMEOUT', 3600); // 1 heure

// Configuration de l'API
define('API_VERSION', '1.0');
define('CORS_ORIGINS', ['http://localhost', 'http://127.0.0.1']);

// Mode de développement
define('DEBUG_MODE', true);
define('LOG_LEVEL', 'INFO');
?>";

file_put_contents('config.php', $configContent);
echo "✅ Fichier config.php créé\n";

// Créer le fichier .htaccess
echo "🔒 Configuration Apache...\n";

$htaccessContent = "# Project Tracker - Configuration Apache
RewriteEngine On

# Redirection vers HTTPS (optionnel)
# RewriteCond %{HTTPS} off
# RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Gestion des erreurs
ErrorDocument 404 /404.html
ErrorDocument 500 /500.html

# Sécurité
<Files "config.php">
    Order Allow,Deny
    Deny from all
</Files>

<Files "database.sql">
    Order Allow,Deny
    Deny from all
</Files>

# Headers de sécurité
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' cdnjs.cloudflare.com; font-src 'self' cdnjs.cloudflare.com; img-src 'self' data:;"
</IfModule>

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType image/jpg "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/gif "access plus 1 month"
    ExpiresByType image/svg+xml "access plus 1 month"
</IfModule>

# API Routes
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^api/(.*)$ api.php [QSA,L]

# SPA Routes (pour le futur)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.html [QSA,L]
";

file_put_contents('.htaccess', $htaccessContent);
echo "✅ Fichier .htaccess créé\n";

// Créer les fichiers d'erreur
echo "📄 Création des pages d'erreur...\n";

$error404Content = "<!DOCTYPE html>
<html lang='fr'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Page non trouvée - Project Tracker</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .error-code { font-size: 72px; color: #667eea; margin: 0; }
        .error-message { font-size: 24px; color: #666; margin: 20px 0; }
        .back-link { color: #667eea; text-decoration: none; }
    </style>
</head>
<body>
    <h1 class='error-code'>404</h1>
    <p class='error-message'>Page non trouvée</p>
    <a href='/' class='back-link'>Retour à l'accueil</a>
</body>
</html>";

file_put_contents('404.html', $error404Content);

$error500Content = "<!DOCTYPE html>
<html lang='fr'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Erreur serveur - Project Tracker</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .error-code { font-size: 72px; color: #f44336; margin: 0; }
        .error-message { font-size: 24px; color: #666; margin: 20px 0; }
        .back-link { color: #667eea; text-decoration: none; }
    </style>
</head>
<body>
    <h1 class='error-code'>500</h1>
    <p class='error-message'>Erreur interne du serveur</p>
    <a href='/' class='back-link'>Retour à l'accueil</a>
</body>
</html>";

file_put_contents('500.html', $error500Content);
echo "✅ Pages d'erreur créées\n";

// Créer le script de sauvegarde
echo "💾 Création du script de sauvegarde...\n";

$backupScript = "<?php
/**
 * Script de sauvegarde automatique de la base de données
 * Usage: php backup.php [nom_du_fichier]
 */

require_once 'config.php';

\$backupFile = \$argv[1] ?? 'backup_' . date('Y-m-d_H-i-s') . '.sql';
\$backupPath = 'backups/' . \$backupFile;

// Créer le dossier backups s'il n'existe pas
if (!is_dir('backups')) {
    mkdir('backups', 0755, true);
}

// Commande mysqldump
\$command = sprintf(
    'mysqldump --host=%s --user=%s --password=%s --single-transaction --routines --triggers %s > %s',
    escapeshellarg(DB_HOST),
    escapeshellarg(DB_USER),
    escapeshellarg(DB_PASS),
    escapeshellarg(DB_NAME),
    escapeshellarg(\$backupPath)
);

echo \"Sauvegarde en cours...\\n\";
\$result = shell_exec(\$command);

if (file_exists(\$backupPath) && filesize(\$backupPath) > 0) {
    echo \"✅ Sauvegarde créée: {\$backupPath}\\n\";
    echo \"Taille: \" . number_format(filesize(\$backupPath) / 1024, 2) . \" KB\\n\";
} else {
    echo \"❌ Erreur lors de la sauvegarde\\n\";
    exit(1);
}

// Compression optionnelle
if (extension_loaded('zlib')) {
    \$compressedFile = \$backupPath . '.gz';
    \$data = file_get_contents(\$backupPath);
    file_put_contents(\$compressedFile, gzencode(\$data));
    unlink(\$backupPath);
    echo \"✅ Fichier compressé: {\$compressedFile}\\n\";
}
?>";

file_put_contents('backup.php', $backupScript);
echo "✅ Script de sauvegarde créé\n";

// Créer le script de restauration
echo "🔄 Création du script de restauration...\n";

$restoreScript = "<?php
/**
 * Script de restauration de la base de données
 * Usage: php restore.php fichier_backup.sql
 */

require_once 'config.php';

if (!isset(\$argv[1])) {
    echo \"Usage: php restore.php fichier_backup.sql\\n\";
    exit(1);
}

\$backupFile = \$argv[1];

if (!file_exists(\$backupFile)) {
    echo \"❌ Fichier de sauvegarde non trouvé: {\$backupFile}\\n\";
    exit(1);
}

// Décompression si nécessaire
if (substr(\$backupFile, -3) === '.gz') {
    echo \"Décompression en cours...\\n\";
    \$data = gzdecode(file_get_contents(\$backupFile));
    \$tempFile = tempnam(sys_get_temp_dir(), 'restore_');
    file_put_contents(\$tempFile, \$data);
    \$backupFile = \$tempFile;
}

// Commande mysql
\$command = sprintf(
    'mysql --host=%s --user=%s --password=%s %s < %s',
    escapeshellarg(DB_HOST),
    escapeshellarg(DB_USER),
    escapeshellarg(DB_PASS),
    escapeshellarg(DB_NAME),
    escapeshellarg(\$backupFile)
);

echo \"Restauration en cours...\\n\";
\$result = shell_exec(\$command);

if (\$result === null) {
    echo \"✅ Base de données restaurée avec succès\\n\";
} else {
    echo \"❌ Erreur lors de la restauration\\n\";
    echo \$result;
    exit(1);
}

// Nettoyage
if (isset(\$tempFile)) {
    unlink(\$tempFile);
}
?>";

file_put_contents('restore.php', $restoreScript);
echo "✅ Script de restauration créé\n";

// Créer le README de déploiement
echo "📖 Création de la documentation...\n";

$readmeContent = "# Project Tracker - Guide de Déploiement

## 🚀 Installation Rapide

### Prérequis
- PHP 7.4+ avec extension PDO MySQL
- MySQL 5.7+ ou MariaDB 10.3+
- Serveur web (Apache/Nginx)
- Composer (optionnel)

### Étapes d'installation

1. **Cloner le projet**
   \`\`\`bash
   git clone [url-du-repo] project-tracker
   cd project-tracker
   \`\`\`

2. **Exécuter le script de déploiement**
   \`\`\`bash
   php deploy.php
   \`\`\`

3. **Configurer la base de données**
   \`\`\`bash
   mysql -u root -p < database.sql
   \`\`\`

4. **Configurer les permissions**
   \`\`\`bash
   chmod 755 .
   chmod 644 *.php *.html *.css *.js
   chmod 600 config.php
   \`\`\`

5. **Accéder à l'application**
   Ouvrez votre navigateur et allez sur: \`http://votre-domaine/\`

## 🔧 Configuration

### Base de données
Modifiez le fichier \`config.php\` pour ajuster les paramètres de connexion:

\`\`\`php
define('DB_HOST', 'localhost');
define('DB_NAME', 'project_tracker');
define('DB_USER', 'project_tracker');
define('DB_PASS', 'votre_mot_de_passe');
\`\`\`

### Sécurité
- Changez le mot de passe de la base de données
- Configurez HTTPS en production
- Modifiez les paramètres CORS si nécessaire

## 📊 Fonctionnalités

### Gestion des fonctionnalités
- ✅ 40+ fonctionnalités pré-définies
- ✅ Système de priorités (Critique, Haute, Moyenne, Basse)
- ✅ Assignation aux membres de l'équipe
- ✅ Suivi des heures estimées vs réelles
- ✅ Dates d'échéance et d'accomplissement

### Tableau de bord
- ✅ Progression globale en temps réel
- ✅ Statistiques par catégorie
- ✅ Activité récente
- ✅ Compteur de jours restants

### Équipe
- ✅ Gestion des membres (7 rôles)
- ✅ Statistiques individuelles
- ✅ Assignation des tâches

### API REST
- ✅ Endpoints complets pour toutes les fonctionnalités
- ✅ Gestion des erreurs
- ✅ Validation des données
- ✅ Logs d'activité

## 🔄 Maintenance

### Sauvegarde
\`\`\`bash
php backup.php [nom_fichier]
\`\`\`

### Restauration
\`\`\`bash
php restore.php fichier_backup.sql
\`\`\`

### Mise à jour
1. Sauvegardez la base de données
2. Remplacez les fichiers
3. Exécutez les migrations si nécessaire

## 🐛 Dépannage

### Erreurs courantes

**Erreur de connexion à la base de données**
- Vérifiez les paramètres dans \`config.php\`
- Assurez-vous que MySQL est démarré
- Vérifiez les permissions utilisateur

**Erreur 500**
- Vérifiez les logs d'erreur Apache/PHP
- Assurez-vous que les extensions PHP sont installées
- Vérifiez les permissions des fichiers

**Problèmes de performance**
- Activez le cache Redis
- Optimisez les requêtes MySQL
- Utilisez un CDN pour les assets statiques

## 📞 Support

Pour toute question ou problème:
- Créez une issue sur GitHub
- Consultez la documentation
- Contactez l'équipe de développement

## 📝 Changelog

### Version 1.0.0
- ✅ Interface utilisateur complète
- ✅ Base de données MySQL
- ✅ API REST
- ✅ 40+ fonctionnalités critiques
- ✅ Système de suivi avancé
- ✅ Gestion d'équipe
- ✅ Scripts de déploiement

---

**Développé avec ❤️ pour optimiser la gestion de projets**
";

file_put_contents('README.md', $readmeContent);
echo "✅ Documentation créée\n";

// Créer le fichier de test de connexion
echo "🧪 Création du script de test...\n";

$testScript = "<?php
/**
 * Script de test de connexion et de configuration
 */

echo \"🧪 Test de configuration du Project Tracker\\n\";
echo \"==========================================\\n\\n\";

// Test de connexion à la base de données
echo \"📊 Test de connexion à la base de données...\\n\";

try {
    \$pdo = new PDO(
        'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
    echo \"✅ Connexion à la base de données réussie\\n\";
    
    // Test des tables
    \$tables = ['features', 'team_members', 'categories', 'priorities', 'activities'];
    foreach (\$tables as \$table) {
        \$stmt = \$pdo->query(\"SELECT COUNT(*) FROM {\$table}\");
        \$count = \$stmt->fetchColumn();
        echo \"✅ Table {\$table}: {\$count} enregistrements\\n\";
    }
    
} catch (PDOException \$e) {
    echo \"❌ Erreur de connexion: \" . \$e->getMessage() . \"\\n\";
    exit(1);
}

// Test de l'API
echo \"\\n🌐 Test de l'API...\\n\";

\$apiUrl = 'http://' . \$_SERVER['HTTP_HOST'] . dirname(\$_SERVER['PHP_SELF']) . '/api.php';
\$endpoints = ['features', 'team', 'settings', 'stats/global'];

foreach (\$endpoints as \$endpoint) {
    \$url = \$apiUrl . '/' . \$endpoint;
    \$response = @file_get_contents(\$url);
    
    if (\$response !== false) {
        \$data = json_decode(\$response, true);
        if (\$data !== null) {
            echo \"✅ API /{\$endpoint}: OK\\n\";
        } else {
            echo \"⚠️  API /{\$endpoint}: Réponse invalide\\n\";
        }
    } else {
        echo \"❌ API /{\$endpoint}: Erreur de connexion\\n\";
    }
}

// Test des permissions
echo \"\\n🔒 Test des permissions...\\n\";

\$files = ['config.php', 'api.php', 'index.html', 'styles.css', 'script.js'];
foreach (\$files as \$file) {
    if (file_exists(\$file)) {
        \$perms = fileperms(\$file);
        echo \"✅ {\$file}: \" . substr(sprintf('%o', \$perms), -4) . \"\\n\";
    } else {
        echo \"❌ {\$file}: Fichier manquant\\n\";
    }
}

echo \"\\n🎉 Tests terminés!\\n\";
echo \"Si tous les tests sont verts, votre installation est prête.\\n\";
?>";

file_put_contents('test.php', $testScript);
echo "✅ Script de test créé\n";

// Créer le dossier backups
if (!is_dir('backups')) {
    mkdir('backups', 0755, true);
    echo "✅ Dossier backups créé\n";
}

echo "\n🎉 Déploiement terminé avec succès!\n";
echo "================================\n\n";

echo "📋 Prochaines étapes:\n";
echo "1. Configurez votre base de données MySQL\n";
echo "2. Importez le fichier database.sql\n";
echo "3. Testez l'installation avec: php test.php\n";
echo "4. Accédez à votre application via le navigateur\n\n";

echo "🔧 Configuration recommandée:\n";
echo "- Changez le mot de passe de la base de données\n";
echo "- Configurez HTTPS en production\n";
echo "- Activez les sauvegardes automatiques\n";
echo "- Configurez un monitoring\n\n";

echo "📚 Documentation: README.md\n";
echo "🆘 Support: Consultez la documentation ou créez une issue\n\n";

echo "Bon développement! 🚀\n";
?>

