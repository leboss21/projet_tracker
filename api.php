<?php
// Configuration de la base de données
class Database {
    private $host = 'localhost';
    private $db_name = 'project_tracker';
    private $username = 'project_tracker';
    private $password = 'secure_password_2024';
    private $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4",
                $this->username,
                $this->password,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false
                ]
            );
        } catch(PDOException $exception) {
            echo "Erreur de connexion: " . $exception->getMessage();
        }
        return $this->conn;
    }
}

// Classe principale pour la gestion des fonctionnalités
class FeatureManager {
    private $conn;
    private $table_name = "features";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Récupérer toutes les fonctionnalités avec leurs détails
    public function getAllFeatures() {
        $query = "SELECT 
                    f.*,
                    c.name as category_name,
                    c.slug as category_slug,
                    c.color as category_color,
                    c.icon as category_icon,
                    p.name as priority_name,
                    p.level as priority_level,
                    p.color as priority_color,
                    tm_assigned.name as assigned_to_name,
                    tm_completed.name as completed_by_name
                  FROM " . $this->table_name . " f
                  LEFT JOIN categories c ON f.category_id = c.id
                  LEFT JOIN priorities p ON f.priority_id = p.id
                  LEFT JOIN team_members tm_assigned ON f.assigned_to = tm_assigned.id
                  LEFT JOIN team_members tm_completed ON f.completed_by = tm_completed.id
                  ORDER BY p.level ASC, f.due_date ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Récupérer les fonctionnalités par catégorie
    public function getFeaturesByCategory($category_id) {
        $query = "SELECT f.*, c.name as category_name, p.name as priority_name
                  FROM " . $this->table_name . " f
                  LEFT JOIN categories c ON f.category_id = c.id
                  LEFT JOIN priorities p ON f.priority_id = p.id
                  WHERE f.category_id = :category_id
                  ORDER BY p.level ASC, f.due_date ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':category_id', $category_id);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Mettre à jour le statut d'une fonctionnalité
    public function updateFeatureStatus($feature_id, $status, $completed_by = null) {
        $query = "UPDATE " . $this->table_name . " 
                  SET status = :status, 
                      completed_by = :completed_by,
                      completed_at = CASE WHEN :status = 'completed' THEN NOW() ELSE completed_at END,
                      updated_at = NOW()
                  WHERE id = :feature_id";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':completed_by', $completed_by);
        $stmt->bindParam(':feature_id', $feature_id);
        
        if ($stmt->execute()) {
            $this->logActivity($completed_by, 'feature_status_updated', "Statut de la fonctionnalité mis à jour", $feature_id);
            return true;
        }
        return false;
    }

    // Ajouter une nouvelle fonctionnalité
    public function addFeature($data) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (name, description, category_id, priority_id, estimated_hours, assigned_to, due_date, status)
                  VALUES (:name, :description, :category_id, :priority_id, :estimated_hours, :assigned_to, :due_date, :status)";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':name', $data['name']);
        $stmt->bindParam(':description', $data['description']);
        $stmt->bindParam(':category_id', $data['category_id']);
        $stmt->bindParam(':priority_id', $data['priority_id']);
        $stmt->bindParam(':estimated_hours', $data['estimated_hours']);
        $stmt->bindParam(':assigned_to', $data['assigned_to']);
        $stmt->bindParam(':due_date', $data['due_date']);
        $stmt->bindParam(':status', $data['status']);

        if ($stmt->execute()) {
            $feature_id = $this->conn->lastInsertId();
            $this->logActivity($data['assigned_to'], 'feature_created', "Nouvelle fonctionnalité créée: " . $data['name'], $feature_id);
            return $feature_id;
        }
        return false;
    }

    // Supprimer une fonctionnalité
    public function deleteFeature($feature_id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :feature_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':feature_id', $feature_id);
        
        if ($stmt->execute()) {
            $this->logActivity(null, 'feature_deleted', "Fonctionnalité supprimée", $feature_id);
            return true;
        }
        return false;
    }

    // Mettre à jour les heures réelles
    public function updateActualHours($feature_id, $actual_hours) {
        $query = "UPDATE " . $this->table_name . " 
                  SET actual_hours = :actual_hours, updated_at = NOW()
                  WHERE id = :feature_id";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':actual_hours', $actual_hours);
        $stmt->bindParam(':feature_id', $feature_id);
        
        return $stmt->execute();
    }

    // Logger une activité
    private function logActivity($user_id, $action, $description, $feature_id = null) {
        $query = "INSERT INTO activities (user_id, action, description, feature_id) 
                  VALUES (:user_id, :action, :description, :feature_id)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':action', $action);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':feature_id', $feature_id);
        $stmt->execute();
    }
}

// Classe pour la gestion des statistiques
class StatsManager {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Récupérer les statistiques globales
    public function getGlobalStats() {
        $query = "SELECT * FROM project_stats";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetch();
    }

    // Récupérer les statistiques par catégorie
    public function getCategoryStats() {
        $query = "SELECT * FROM category_stats ORDER BY completion_percentage DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Récupérer les activités récentes
    public function getRecentActivities($limit = 10) {
        $query = "SELECT a.*, tm.name as user_name, f.name as feature_name
                  FROM activities a
                  LEFT JOIN team_members tm ON a.user_id = tm.id
                  LEFT JOIN features f ON a.feature_id = f.id
                  ORDER BY a.created_at DESC
                  LIMIT :limit";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Récupérer les fonctionnalités en retard
    public function getOverdueFeatures() {
        $query = "SELECT f.*, c.name as category_name, p.name as priority_name, tm.name as assigned_to_name
                  FROM features f
                  LEFT JOIN categories c ON f.category_id = c.id
                  LEFT JOIN priorities p ON f.priority_id = p.id
                  LEFT JOIN team_members tm ON f.assigned_to = tm.id
                  WHERE f.due_date < CURDATE() AND f.status != 'completed'
                  ORDER BY f.due_date ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}

// Classe pour la gestion des équipes
class TeamManager {
    private $conn;
    private $table_name = "team_members";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Récupérer tous les membres de l'équipe
    public function getAllMembers() {
        $query = "SELECT * FROM " . $this->table_name . " WHERE is_active = 1 ORDER BY name ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Ajouter un nouveau membre
    public function addMember($data) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (name, email, role, avatar)
                  VALUES (:name, :email, :role, :avatar)";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':name', $data['name']);
        $stmt->bindParam(':email', $data['email']);
        $stmt->bindParam(':role', $data['role']);
        $stmt->bindParam(':avatar', $data['avatar']);

        if ($stmt->execute()) {
            $member_id = $this->conn->lastInsertId();
            $this->logActivity($member_id, 'member_added', "Nouveau membre ajouté: " . $data['name']);
            return $member_id;
        }
        return false;
    }

    // Récupérer les statistiques d'un membre
    public function getMemberStats($member_id) {
        $query = "SELECT 
                    COUNT(*) as total_assigned,
                    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
                    COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
                    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
                    SUM(estimated_hours) as total_estimated_hours,
                    SUM(actual_hours) as total_actual_hours
                  FROM features 
                  WHERE assigned_to = :member_id";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':member_id', $member_id);
        $stmt->execute();
        return $stmt->fetch();
    }

    private function logActivity($user_id, $action, $description) {
        $query = "INSERT INTO activities (user_id, action, description) 
                  VALUES (:user_id, :action, :description)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':action', $action);
        $stmt->bindParam(':description', $description);
        $stmt->execute();
    }
}

// Classe pour la gestion des paramètres
class SettingsManager {
    private $conn;
    private $table_name = "project_settings";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Récupérer tous les paramètres
    public function getAllSettings() {
        $query = "SELECT * FROM " . $this->table_name;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $settings = [];
        while ($row = $stmt->fetch()) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }
        return $settings;
    }

    // Mettre à jour un paramètre
    public function updateSetting($key, $value) {
        $query = "UPDATE " . $this->table_name . " 
                  SET setting_value = :value, updated_at = NOW()
                  WHERE setting_key = :key";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':value', $value);
        $stmt->bindParam(':key', $key);
        
        return $stmt->execute();
    }
}

// Gestion des erreurs et réponses JSON
function sendResponse($data, $status_code = 200) {
    http_response_code($status_code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function sendError($message, $status_code = 400) {
    sendResponse(['error' => $message], $status_code);
}

// Initialisation de la base de données
try {
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        sendError('Erreur de connexion à la base de données', 500);
    }
    
    $featureManager = new FeatureManager($db);
    $statsManager = new StatsManager($db);
    $teamManager = new TeamManager($db);
    $settingsManager = new SettingsManager($db);
    
} catch (Exception $e) {
    sendError('Erreur d\'initialisation: ' . $e->getMessage(), 500);
}

// Router simple pour les API
$request_method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);
$path_parts = explode('/', trim($path, '/'));

// Supprimer le nom du script de l'URL
if (count($path_parts) > 0 && $path_parts[0] === 'api.php') {
    array_shift($path_parts);
}

$endpoint = $path_parts[0] ?? '';

switch ($endpoint) {
    case 'features':
        handleFeaturesEndpoint($featureManager, $request_method, $path_parts);
        break;
    case 'stats':
        handleStatsEndpoint($statsManager, $request_method, $path_parts);
        break;
    case 'team':
        handleTeamEndpoint($teamManager, $request_method, $path_parts);
        break;
    case 'settings':
        handleSettingsEndpoint($settingsManager, $request_method, $path_parts);
        break;
    case 'activities':
        handleActivitiesEndpoint($statsManager, $request_method, $path_parts);
        break;
    default:
        sendError('Endpoint non trouvé', 404);
}

// Gestion des endpoints pour les fonctionnalités
function handleFeaturesEndpoint($featureManager, $method, $path_parts) {
    switch ($method) {
        case 'GET':
            if (isset($path_parts[1])) {
                // Récupérer une fonctionnalité spécifique
                $features = $featureManager->getAllFeatures();
                $feature = array_filter($features, function($f) use ($path_parts) {
                    return $f['id'] == $path_parts[1];
                });
                sendResponse(array_values($feature)[0] ?? null);
            } else {
                // Récupérer toutes les fonctionnalités
                $features = $featureManager->getAllFeatures();
                sendResponse($features);
            }
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            if (!$input) {
                sendError('Données JSON invalides');
            }
            
            $feature_id = $featureManager->addFeature($input);
            if ($feature_id) {
                sendResponse(['id' => $feature_id, 'message' => 'Fonctionnalité ajoutée avec succès']);
            } else {
                sendError('Erreur lors de l\'ajout de la fonctionnalité');
            }
            break;
            
        case 'PUT':
            if (!isset($path_parts[1])) {
                sendError('ID de fonctionnalité requis');
            }
            
            $input = json_decode(file_get_contents('php://input'), true);
            if (!$input) {
                sendError('Données JSON invalides');
            }
            
            if (isset($input['status'])) {
                $success = $featureManager->updateFeatureStatus(
                    $path_parts[1], 
                    $input['status'], 
                    $input['completed_by'] ?? null
                );
            } elseif (isset($input['actual_hours'])) {
                $success = $featureManager->updateActualHours(
                    $path_parts[1], 
                    $input['actual_hours']
                );
            } else {
                sendError('Action non supportée');
            }
            
            if ($success) {
                sendResponse(['message' => 'Fonctionnalité mise à jour avec succès']);
            } else {
                sendError('Erreur lors de la mise à jour');
            }
            break;
            
        case 'DELETE':
            if (!isset($path_parts[1])) {
                sendError('ID de fonctionnalité requis');
            }
            
            $success = $featureManager->deleteFeature($path_parts[1]);
            if ($success) {
                sendResponse(['message' => 'Fonctionnalité supprimée avec succès']);
            } else {
                sendError('Erreur lors de la suppression');
            }
            break;
            
        default:
            sendError('Méthode non supportée', 405);
    }
}

// Gestion des endpoints pour les statistiques
function handleStatsEndpoint($statsManager, $method, $path_parts) {
    if ($method !== 'GET') {
        sendError('Méthode non supportée', 405);
    }
    
    switch ($path_parts[1] ?? 'global') {
        case 'global':
            $stats = $statsManager->getGlobalStats();
            sendResponse($stats);
            break;
            
        case 'categories':
            $stats = $statsManager->getCategoryStats();
            sendResponse($stats);
            break;
            
        case 'overdue':
            $features = $statsManager->getOverdueFeatures();
            sendResponse($features);
            break;
            
        default:
            sendError('Type de statistiques non trouvé', 404);
    }
}

// Gestion des endpoints pour l'équipe
function handleTeamEndpoint($teamManager, $method, $path_parts) {
    switch ($method) {
        case 'GET':
            if (isset($path_parts[1])) {
                // Récupérer les statistiques d'un membre
                $stats = $teamManager->getMemberStats($path_parts[1]);
                sendResponse($stats);
            } else {
                // Récupérer tous les membres
                $members = $teamManager->getAllMembers();
                sendResponse($members);
            }
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            if (!$input) {
                sendError('Données JSON invalides');
            }
            
            $member_id = $teamManager->addMember($input);
            if ($member_id) {
                sendResponse(['id' => $member_id, 'message' => 'Membre ajouté avec succès']);
            } else {
                sendError('Erreur lors de l\'ajout du membre');
            }
            break;
            
        default:
            sendError('Méthode non supportée', 405);
    }
}

// Gestion des endpoints pour les paramètres
function handleSettingsEndpoint($settingsManager, $method, $path_parts) {
    switch ($method) {
        case 'GET':
            $settings = $settingsManager->getAllSettings();
            sendResponse($settings);
            break;
            
        case 'PUT':
            $input = json_decode(file_get_contents('php://input'), true);
            if (!$input || !isset($input['key']) || !isset($input['value'])) {
                sendError('Clé et valeur requises');
            }
            
            $success = $settingsManager->updateSetting($input['key'], $input['value']);
            if ($success) {
                sendResponse(['message' => 'Paramètre mis à jour avec succès']);
            } else {
                sendError('Erreur lors de la mise à jour du paramètre');
            }
            break;
            
        default:
            sendError('Méthode non supportée', 405);
    }
}

// Gestion des endpoints pour les activités
function handleActivitiesEndpoint($statsManager, $method, $path_parts) {
    if ($method !== 'GET') {
        sendError('Méthode non supportée', 405);
    }
    
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
    $activities = $statsManager->getRecentActivities($limit);
    sendResponse($activities);
}
?>

