const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const morgan = require('morgan');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de sécurité
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:"],
        },
    },
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limite chaque IP à 100 requêtes par windowMs
    message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.'
});
app.use('/api/', limiter);

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
    origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques
app.use(express.static('public'));

// Configuration de la base de données PostgreSQL
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'project_tracker',
    password: process.env.DB_PASS || 'secure_password_2024',
    database: process.env.DB_NAME || 'project_tracker',
    port: process.env.DB_PORT || 5432,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
};

// Pool de connexions PostgreSQL
let pool;

// Initialisation de la base de données
async function initDatabase() {
    try {
        pool = new Pool(dbConfig);
        
        // Test de connexion
        const client = await pool.connect();
        console.log('✅ Connexion à la base de données PostgreSQL réussie');
        client.release();
        
        return true;
    } catch (error) {
        console.error('❌ Erreur de connexion à la base de données:', error.message);
        return false;
    }
}

// Middleware pour la gestion des erreurs de base de données
const handleDbError = (res, error, message = 'Erreur de base de données') => {
    console.error('Erreur DB:', error);
    res.status(500).json({ 
        error: message,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
};

// Routes API

// Route de test
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Récupérer toutes les fonctionnalités
app.get('/api/features', async (req, res) => {
    try {
        const query = `
            SELECT 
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
            FROM features f
            LEFT JOIN categories c ON f.category_id = c.id
            LEFT JOIN priorities p ON f.priority_id = p.id
            LEFT JOIN team_members tm_assigned ON f.assigned_to = tm_assigned.id
            LEFT JOIN team_members tm_completed ON f.completed_by = tm_completed.id
            ORDER BY p.level ASC, f.due_date ASC
        `;
        
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des fonctionnalités');
    }
});

// Récupérer une fonctionnalité spécifique
app.get('/api/features/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT 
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
            FROM features f
            LEFT JOIN categories c ON f.category_id = c.id
            LEFT JOIN priorities p ON f.priority_id = p.id
            LEFT JOIN team_members tm_assigned ON f.assigned_to = tm_assigned.id
            LEFT JOIN team_members tm_completed ON f.completed_by = tm_completed.id
            WHERE f.id = ?
        `;
        
        const { rows } = await pool.query(query, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Fonctionnalité non trouvée' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération de la fonctionnalité');
    }
});

// Ajouter une nouvelle fonctionnalité
app.post('/api/features', async (req, res) => {
    try {
        const { name, description, category_id, priority_id, estimated_hours, assigned_to, due_date, status = 'pending' } = req.body;
        
        if (!name || !category_id || !priority_id) {
            return res.status(400).json({ error: 'Nom, catégorie et priorité sont requis' });
        }
        
        const query = `
            INSERT INTO features (name, description, category_id, priority_id, estimated_hours, assigned_to, due_date, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id
        `;
        
        const { rows } = await pool.query(query, [
            name, description, category_id, priority_id, 
            estimated_hours || 0, assigned_to || null, due_date || null, status
        ]);
        
        // Logger l'activité
        await logActivity(assigned_to || null, 'feature_created', `Nouvelle fonctionnalité créée: ${name}`, rows[0].id);
        
        res.status(201).json({ 
            id: rows[0].id, 
            message: 'Fonctionnalité ajoutée avec succès' 
        });
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de l\'ajout de la fonctionnalité');
    }
});

// Mettre à jour le statut d'une fonctionnalité
app.put('/api/features/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, completed_by, actual_hours } = req.body;
        
        let query, params;
        
        if (status !== undefined) {
            query = `
                UPDATE features 
                SET status = ?, 
                    completed_by = ?,
                    completed_at = CASE WHEN ? = 'completed' THEN NOW() ELSE completed_at END,
                    updated_at = NOW()
                WHERE id = ?
            `;
            params = [status, completed_by || null, status, id];
        } else if (actual_hours !== undefined) {
            query = `
                UPDATE features 
                SET actual_hours = ?, updated_at = NOW()
                WHERE id = ?
            `;
            params = [actual_hours, id];
        } else {
            return res.status(400).json({ error: 'Statut ou heures réelles requis' });
        }
        
        const { rows } = await pool.query(query, params);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Fonctionnalité non trouvée' });
        }
        
        // Logger l'activité
        const action = status !== undefined ? 'feature_status_updated' : 'feature_hours_updated';
        await logActivity(completed_by || null, action, `Fonctionnalité mise à jour`, id);
        
        res.json({ message: 'Fonctionnalité mise à jour avec succès' });
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la mise à jour de la fonctionnalité');
    }
});

// Supprimer une fonctionnalité
app.delete('/api/features/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const query = 'DELETE FROM features WHERE id = ?';
        const [result] = await pool.execute(query, [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Fonctionnalité non trouvée' });
        }
        
        // Logger l'activité
        await logActivity(null, 'feature_deleted', `Fonctionnalité supprimée`, id);
        
        res.json({ message: 'Fonctionnalité supprimée avec succès' });
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la suppression de la fonctionnalité');
    }
});

// Récupérer les statistiques globales
app.get('/api/stats/global', async (req, res) => {
    try {
        const query = 'SELECT * FROM project_stats';
        const { rows } = await pool.query(query);
        res.json(rows[0] || {});
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des statistiques');
    }
});

// Récupérer les statistiques par catégorie
app.get('/api/stats/categories', async (req, res) => {
    try {
        const query = 'SELECT * FROM category_stats ORDER BY completion_percentage DESC';
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des statistiques par catégorie');
    }
});

// Récupérer les fonctionnalités en retard
app.get('/api/stats/overdue', async (req, res) => {
    try {
        const query = `
            SELECT f.*, c.name as category_name, p.name as priority_name, tm.name as assigned_to_name
            FROM features f
            LEFT JOIN categories c ON f.category_id = c.id
            LEFT JOIN priorities p ON f.priority_id = p.id
            LEFT JOIN team_members tm ON f.assigned_to = tm.id
            WHERE f.due_date < CURDATE() AND f.status != 'completed'
            ORDER BY f.due_date ASC
        `;
        
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des fonctionnalités en retard');
    }
});

// Récupérer tous les membres de l'équipe
app.get('/api/team', async (req, res) => {
    try {
        const query = 'SELECT * FROM team_members WHERE is_active = 1 ORDER BY name ASC';
        const { rows } = await pool.query(query);
        res.json(rows);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération de l\'équipe');
    }
});

// Récupérer les statistiques d'un membre
app.get('/api/team/:id/stats', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT 
                COUNT(*) as total_assigned,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
                COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
                SUM(estimated_hours) as total_estimated_hours,
                SUM(actual_hours) as total_actual_hours
            FROM features 
            WHERE assigned_to = ?
        `;
        
        const { rows } = await pool.query(query, [id]);
        res.json(rows[0] || {});
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des statistiques du membre');
    }
});

// Ajouter un nouveau membre
app.post('/api/team', async (req, res) => {
    try {
        const { name, email, role, avatar } = req.body;
        
        if (!name || !email || !role) {
            return res.status(400).json({ error: 'Nom, email et rôle sont requis' });
        }
        
        const query = `
            INSERT INTO team_members (name, email, role, avatar)
            VALUES (?, ?, ?, ?)
        `;
        
        const [result] = await pool.execute(query, [name, email, role, avatar]);
        
        // Logger l'activité
        await logActivity(result.insertId, 'member_added', `Nouveau membre ajouté: ${name}`);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Membre ajouté avec succès' 
        });
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de l\'ajout du membre');
    }
});

// Récupérer tous les paramètres
app.get('/api/settings', async (req, res) => {
    try {
        const query = 'SELECT * FROM project_settings';
        const { rows } = await pool.query(query);
        
        const settings = {};
        rows.forEach(row => {
            settings[row.setting_key] = row.setting_value;
        });
        
        res.json(settings);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des paramètres');
    }
});

// Mettre à jour un paramètre
app.put('/api/settings', async (req, res) => {
    try {
        const { key, value } = req.body;
        
        if (!key || value === undefined) {
            return res.status(400).json({ error: 'Clé et valeur requises' });
        }
        
        const query = `
            UPDATE project_settings 
            SET setting_value = ?, updated_at = NOW()
            WHERE setting_key = ?
        `;
        
        const [result] = await pool.execute(query, [value, key]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Paramètre non trouvé' });
        }
        
        res.json({ message: 'Paramètre mis à jour avec succès' });
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la mise à jour du paramètre');
    }
});

// Récupérer les activités récentes
app.get('/api/activities', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const query = `
            SELECT a.*, tm.name as user_name, f.name as feature_name
            FROM activities a
            LEFT JOIN team_members tm ON a.user_id = tm.id
            LEFT JOIN features f ON a.feature_id = f.id
            ORDER BY a.created_at DESC
            LIMIT ?
        `;
        
        const [rows] = await pool.execute(query, [limit]);
        res.json(rows);
    } catch (error) {
        handleDbError(res, error, 'Erreur lors de la récupération des activités');
    }
});

// Fonction pour logger une activité
async function logActivity(userId, action, description, featureId = null) {
    try {
        const query = `
            INSERT INTO activities (user_id, action, description, feature_id) 
            VALUES (?, ?, ?, ?)
        `;
        await pool.execute(query, [userId, action, description, featureId]);
    } catch (error) {
        console.error('Erreur lors du logging:', error);
    }
}

// Route pour servir l'application React (si nécessaire)
app.get('*', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// Gestionnaire d'erreurs global
app.use((error, req, res, next) => {
    console.error('Erreur globale:', error);
    res.status(500).json({ 
        error: 'Erreur interne du serveur',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
});

// Démarrage du serveur
async function startServer() {
    const dbConnected = await initDatabase();
    
    if (!dbConnected) {
        console.error('❌ Impossible de démarrer le serveur sans connexion à la base de données');
        process.exit(1);
    }
    
    app.listen(PORT, () => {
        console.log(`🚀 Serveur démarré sur le port ${PORT}`);
        console.log(`📊 API disponible sur http://localhost:${PORT}/api`);
        console.log(`🌐 Application disponible sur http://localhost:${PORT}`);
    });
}

// Gestion des signaux de fermeture
process.on('SIGINT', async () => {
    console.log('\n🛑 Arrêt du serveur...');
    if (pool) {
        await pool.end();
        console.log('✅ Connexions à la base de données fermées');
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Arrêt du serveur...');
    if (pool) {
        await pool.end();
        console.log('✅ Connexions à la base de données fermées');
    }
    process.exit(0);
});

startServer();
