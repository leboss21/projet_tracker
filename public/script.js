// Configuration API pour Vercel
const API_BASE_URL = window.location.origin + '/api';

// Données du projet (maintenant synchronisées avec MySQL)
let projectData = {
    features: [],
    team: [],
    settings: {
        v1Deadline: '2024-06-01',
        v2Deadline: '2024-12-01'
    },
    stats: {},
    activities: []
};

// Fonctionnalités par défaut
const defaultFeatures = [
    // Hôtels
    { id: 1, name: 'Recherche d\'hôtels', category: 'hotels', description: 'Système de recherche avec filtres (prix, localisation, équipements)', priority: 'high', completed: false },
    { id: 2, name: 'Réservation d\'hôtels', category: 'hotels', description: 'Processus de réservation avec paiement sécurisé', priority: 'high', completed: false },
    { id: 3, name: 'Gestion des chambres', category: 'hotels', description: 'Affichage des types de chambres et disponibilités', priority: 'medium', completed: false },
    { id: 4, name: 'Avis et notes', category: 'hotels', description: 'Système d\'évaluation des hôtels par les clients', priority: 'medium', completed: false },
    { id: 5, name: 'Photos et galeries', category: 'hotels', description: 'Affichage des photos des hôtels et chambres', priority: 'low', completed: false },
    
    // Vols
    { id: 6, name: 'Recherche de vols', category: 'flights', description: 'Recherche multi-critères (dates, destinations, compagnies)', priority: 'high', completed: false },
    { id: 7, name: 'Réservation de vols', category: 'flights', description: 'Sélection des sièges et processus de réservation', priority: 'high', completed: false },
    { id: 8, name: 'Gestion des bagages', category: 'flights', description: 'Options de bagages et frais supplémentaires', priority: 'medium', completed: false },
    { id: 9, name: 'Alertes prix', category: 'flights', description: 'Notifications pour les variations de prix', priority: 'low', completed: false },
    { id: 10, name: 'Comparaison de prix', category: 'flights', description: 'Comparaison entre différentes compagnies', priority: 'medium', completed: false },
    
    // Tours
    { id: 11, name: 'Catalogue de tours', category: 'tours', description: 'Liste des excursions et activités disponibles', priority: 'high', completed: false },
    { id: 12, name: 'Réservation de tours', category: 'tours', description: 'Système de réservation pour les excursions', priority: 'high', completed: false },
    { id: 13, name: 'Guides touristiques', category: 'tours', description: 'Profils et informations sur les guides', priority: 'medium', completed: false },
    { id: 14, name: 'Itinéraires personnalisés', category: 'tours', description: 'Création d\'itinéraires sur mesure', priority: 'low', completed: false },
    { id: 15, name: 'Évaluations des tours', category: 'tours', description: 'Système de notation des excursions', priority: 'medium', completed: false },
    
    // Événements
    { id: 16, name: 'Calendrier d\'événements', category: 'events', description: 'Affichage des événements par date et localisation', priority: 'high', completed: false },
    { id: 17, name: 'Réservation d\'événements', category: 'events', description: 'Achat de billets et réservation de places', priority: 'high', completed: false },
    { id: 18, name: 'Notifications événements', category: 'events', description: 'Alertes pour nouveaux événements et rappels', priority: 'medium', completed: false },
    { id: 19, name: 'Partage social', category: 'events', description: 'Partage d\'événements sur les réseaux sociaux', priority: 'low', completed: false },
    { id: 20, name: 'Événements recommandés', category: 'events', description: 'Suggestions basées sur les préférences', priority: 'low', completed: false },
    
    // Général
    { id: 21, name: 'Authentification utilisateur', category: 'general', description: 'Système de connexion et inscription', priority: 'high', completed: false },
    { id: 22, name: 'Profil utilisateur', category: 'general', description: 'Gestion du profil et des préférences', priority: 'high', completed: false },
    { id: 23, name: 'Paiement sécurisé', category: 'general', description: 'Intégration des solutions de paiement', priority: 'high', completed: false },
    { id: 24, name: 'Support client', category: 'general', description: 'Chat en direct et système de tickets', priority: 'medium', completed: false },
    { id: 25, name: 'Application mobile', category: 'general', description: 'Version mobile responsive', priority: 'medium', completed: false },
    { id: 26, name: 'Multi-langues', category: 'general', description: 'Support de plusieurs langues', priority: 'low', completed: false },
    { id: 27, name: 'API REST', category: 'general', description: 'API pour intégrations tierces', priority: 'medium', completed: false },
    { id: 28, name: 'Analytics', category: 'general', description: 'Tableaux de bord et statistiques', priority: 'low', completed: false }
];

// Équipe par défaut
const defaultTeam = [
    { id: 1, name: 'Vous', email: 'admin@projet.com', role: 'admin', avatar: 'A' },
    { id: 2, name: 'Développeur Frontend', email: 'frontend@projet.com', role: 'developer', avatar: 'DF' },
    { id: 3, name: 'Développeur Backend', email: 'backend@projet.com', role: 'developer', avatar: 'DB' },
    { id: 4, name: 'Designer UX/UI', email: 'designer@projet.com', role: 'designer', avatar: 'DU' },
    { id: 5, name: 'Chef de Projet', email: 'manager@projet.com', role: 'manager', avatar: 'CP' }
];

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        await loadDataFromAPI();
        setupNavigation();
        setupEventListeners();
        renderDashboard();
        renderFeatures();
        renderTeam();
        updateProgress();
        updateDeadlineCountdown();
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        showError('Erreur de connexion à la base de données. Vérifiez votre configuration.');
    }
}

// Navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav a');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Mettre à jour la navigation active
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Afficher la section correspondante
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// Gestion des événements
function setupEventListeners() {
    // Filtres des fonctionnalités
    document.getElementById('category-filter').addEventListener('change', filterFeatures);
    document.getElementById('status-filter').addEventListener('change', filterFeatures);
    
    // Paramètres de dates
    document.getElementById('v1-deadline').addEventListener('change', updateSettings);
    document.getElementById('v2-deadline').addEventListener('change', updateSettings);
    
    // Sauvegarde automatique
    setInterval(saveData, 30000); // Sauvegarde toutes les 30 secondes
}

// Gestion des données via API
async function loadDataFromAPI() {
    try {
        // Charger les fonctionnalités
        const featuresResponse = await fetch(`${API_BASE_URL}/features`);
        projectData.features = await featuresResponse.json();
        
        // Charger l'équipe
        const teamResponse = await fetch(`${API_BASE_URL}/team`);
        projectData.team = await teamResponse.json();
        
        // Charger les paramètres
        const settingsResponse = await fetch(`${API_BASE_URL}/settings`);
        const settings = await settingsResponse.json();
        projectData.settings = settings;
        
        // Charger les statistiques
        const statsResponse = await fetch(`${API_BASE_URL}/stats/global`);
        projectData.stats = await statsResponse.json();
        
        // Charger les activités récentes
        const activitiesResponse = await fetch(`${API_BASE_URL}/activities?limit=10`);
        projectData.activities = await activitiesResponse.json();
        
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        throw error;
    }
}

// Fonctions utilitaires pour les appels API
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    
    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }
    
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur API');
    }
    
    return await response.json();
}

function exportData() {
    const dataStr = JSON.stringify(projectData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'project-tracker-data.json';
    link.click();
    URL.revokeObjectURL(url);
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    projectData = JSON.parse(e.target.result);
                    saveData();
                    location.reload();
                } catch (error) {
                    alert('Erreur lors de l\'importation du fichier');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Rendu du tableau de bord
function renderDashboard() {
    updateOverallProgress();
    updateCategoryProgress();
    updateRecentActivity();
}

function updateOverallProgress() {
    const stats = projectData.stats;
    const percentage = stats.completion_percentage || 0;
    
    document.getElementById('overall-progress').textContent = percentage.toFixed(1) + '%';
    document.getElementById('overall-stats').textContent = `${stats.completed_features || 0} fonctionnalités terminées sur ${stats.total_features || 0}`;
    
    // Mettre à jour le cercle de progression
    const circle = document.querySelector('.progress-ring-fill');
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = offset;
}

async function updateCategoryProgress() {
    try {
        const categoryStats = await apiCall('stats/categories');
        
        categoryStats.forEach(stat => {
            const categorySlug = stat.category_slug;
            const percentage = stat.completion_percentage || 0;
            
            const progressElement = document.getElementById(`${categorySlug}-progress`);
            const percentageElement = document.getElementById(`${categorySlug}-percentage`);
            
            if (progressElement && percentageElement) {
                progressElement.style.width = percentage + '%';
                percentageElement.textContent = percentage.toFixed(1) + '%';
            }
        });
    } catch (error) {
        console.error('Erreur lors du chargement des statistiques par catégorie:', error);
    }
}

function updateRecentActivity() {
    const activities = projectData.activities || [];
    const activityList = document.getElementById('activity-list');
    
    if (activities.length === 0) {
        activityList.innerHTML = `
            <div class="activity-item">
                <i class="fas fa-info-circle"></i>
                <span>Aucune activité récente</span>
                <span class="activity-time">--</span>
            </div>
        `;
        return;
    }
    
    activityList.innerHTML = activities.map(activity => {
        const time = new Date(activity.created_at).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        return `
            <div class="activity-item">
                <i class="fas fa-check-circle"></i>
                <span>${activity.description}</span>
                <span class="activity-time">${time}</span>
            </div>
        `;
    }).join('');
}

function updateDeadlineCountdown() {
    const deadline = new Date(projectData.settings.v1Deadline);
    const now = new Date();
    const diffTime = deadline - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    document.getElementById('days-remaining').textContent = diffDays > 0 ? diffDays : 0;
}

// Rendu des fonctionnalités
function renderFeatures() {
    const featuresGrid = document.getElementById('features-grid');
    featuresGrid.innerHTML = projectData.features.map(feature => createFeatureCard(feature)).join('');
}

function createFeatureCard(feature) {
    const statusClass = feature.status === 'completed' ? 'completed' : 'pending';
    const priorityClass = feature.priority_name ? feature.priority_name.toLowerCase().replace(' ', '_') : 'medium';
    
    return `
        <div class="feature-card" data-category="${feature.category_slug}" data-status="${statusClass}">
            <div class="feature-header">
                <div>
                    <div class="feature-title">${feature.name}</div>
                    <span class="feature-category ${feature.category_slug}">${feature.category_name}</span>
                </div>
                <input type="checkbox" class="feature-checkbox" ${feature.status === 'completed' ? 'checked' : ''} 
                       onchange="toggleFeature(${feature.id})">
            </div>
            <div class="feature-description">${feature.description || 'Aucune description'}</div>
            <div class="feature-details">
                <div class="feature-info">
                    <span class="feature-priority ${priorityClass}">${feature.priority_name}</span>
                    ${feature.assigned_to_name ? `<span class="feature-assigned">Assigné à: ${feature.assigned_to_name}</span>` : ''}
                </div>
                <div class="feature-dates">
                    ${feature.due_date ? `<span class="feature-due">Échéance: ${new Date(feature.due_date).toLocaleDateString('fr-FR')}</span>` : ''}
                    ${feature.completed_at ? `<span class="feature-completed">Terminé le: ${new Date(feature.completed_at).toLocaleDateString('fr-FR')}</span>` : ''}
                </div>
                <div class="feature-hours">
                    ${feature.estimated_hours ? `<span>Estimé: ${feature.estimated_hours}h</span>` : ''}
                    ${feature.actual_hours ? `<span>Réel: ${feature.actual_hours}h</span>` : ''}
                </div>
            </div>
            <div class="feature-footer">
                <div class="feature-actions">
                    <button class="btn-icon" onclick="editFeature(${feature.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon" onclick="updateHours(${feature.id})" title="Mettre à jour les heures">
                        <i class="fas fa-clock"></i>
                    </button>
                    <button class="btn-icon" onclick="deleteFeature(${feature.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

async function toggleFeature(featureId) {
    try {
        const feature = projectData.features.find(f => f.id === featureId);
        if (!feature) return;
        
        const newStatus = feature.status === 'completed' ? 'pending' : 'completed';
        const completedBy = newStatus === 'completed' ? 1 : null; // ID de l'utilisateur actuel
        
        await apiCall(`features/${featureId}`, 'PUT', {
            status: newStatus,
            completed_by: completedBy
        });
        
        // Mettre à jour les données locales
        feature.status = newStatus;
        if (newStatus === 'completed') {
            feature.completed_at = new Date().toISOString();
            feature.completed_by_name = 'Vous';
        } else {
            feature.completed_at = null;
            feature.completed_by_name = null;
        }
        
        // Recharger les données pour avoir les statistiques à jour
        await loadDataFromAPI();
        updateProgress();
        renderFeatures();
        
        showSuccess(`Fonctionnalité "${feature.name}" ${newStatus === 'completed' ? 'terminée' : 'réactivée'}`);
        
    } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
        showError('Erreur lors de la mise à jour de la fonctionnalité');
    }
}

function filterFeatures() {
    const categoryFilter = document.getElementById('category-filter').value;
    const statusFilter = document.getElementById('status-filter').value;
    const cards = document.querySelectorAll('.feature-card');
    
    cards.forEach(card => {
        const category = card.dataset.category;
        const status = card.dataset.status;
        
        const categoryMatch = categoryFilter === 'all' || category === categoryFilter;
        const statusMatch = statusFilter === 'all' || status === statusFilter;
        
        card.style.display = categoryMatch && statusMatch ? 'block' : 'none';
    });
}

async function addFeature() {
    try {
        const name = document.getElementById('feature-name').value;
        const category = document.getElementById('feature-category').value;
        const description = document.getElementById('feature-description').value;
        const priority = document.getElementById('feature-priority').value;
        const estimatedHours = document.getElementById('feature-estimated-hours').value;
        const assignedTo = document.getElementById('feature-assigned-to').value;
        const dueDate = document.getElementById('feature-due-date').value;
        
        if (!name.trim()) {
            showError('Veuillez saisir un nom pour la fonctionnalité');
            return;
        }
        
        // Trouver les IDs correspondants
        const categoryId = getCategoryId(category);
        const priorityId = getPriorityId(priority);
        
        const newFeature = {
            name: name.trim(),
            description: description.trim(),
            category_id: categoryId,
            priority_id: priorityId,
            estimated_hours: estimatedHours || 0,
            assigned_to: assignedTo || null,
            due_date: dueDate || null,
            status: 'pending'
        };
        
        const result = await apiCall('features', 'POST', newFeature);
        
        if (result.id) {
            // Recharger les données
            await loadDataFromAPI();
            renderFeatures();
            updateProgress();
            closeModal('add-feature-modal');
            showSuccess(`Nouvelle fonctionnalité ajoutée: "${name}"`);
            
            // Réinitialiser le formulaire
            document.getElementById('add-feature-form').reset();
        }
        
    } catch (error) {
        console.error('Erreur lors de l\'ajout:', error);
        showError('Erreur lors de l\'ajout de la fonctionnalité');
    }
}

// Fonctions utilitaires pour les IDs
function getCategoryId(categorySlug) {
    const categoryMap = {
        'hotels': 1,
        'flights': 2,
        'tours': 3,
        'events': 4,
        'general': 5,
        'security': 6,
        'performance': 7,
        'integration': 8
    };
    return categoryMap[categorySlug] || 5;
}

function getPriorityId(priorityName) {
    const priorityMap = {
        'Critique': 1,
        'Haute': 2,
        'Moyenne': 3,
        'Basse': 4
    };
    return priorityMap[priorityName] || 3;
}

// Fonction pour mettre à jour les heures
async function updateHours(featureId) {
    const feature = projectData.features.find(f => f.id === featureId);
    if (!feature) return;
    
    const currentHours = feature.actual_hours || 0;
    const newHours = prompt(`Heures réelles pour "${feature.name}":`, currentHours);
    
    if (newHours !== null && !isNaN(newHours)) {
        try {
            await apiCall(`features/${featureId}`, 'PUT', {
                actual_hours: parseFloat(newHours)
            });
            
            feature.actual_hours = parseFloat(newHours);
            renderFeatures();
            showSuccess(`Heures mises à jour: ${newHours}h`);
            
        } catch (error) {
            console.error('Erreur lors de la mise à jour des heures:', error);
            showError('Erreur lors de la mise à jour des heures');
        }
    }
}

// Fonctions d'affichage des messages
function showSuccess(message) {
    showMessage(message, 'success');
}

function showError(message) {
    showMessage(message, 'error');
}

function showMessage(message, type) {
    // Créer un élément de notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Ajouter au body
    document.body.appendChild(notification);
    
    // Animation d'apparition
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

async function deleteFeature(featureId) {
    const feature = projectData.features.find(f => f.id === featureId);
    if (!feature) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${feature.name}" ?`)) {
        try {
            await apiCall(`features/${featureId}`, 'DELETE');
            
            // Recharger les données
            await loadDataFromAPI();
            renderFeatures();
            updateProgress();
            showSuccess(`Fonctionnalité "${feature.name}" supprimée`);
            
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            showError('Erreur lors de la suppression de la fonctionnalité');
        }
    }
}

function showAddFeatureModal() {
    document.getElementById('add-feature-modal').style.display = 'block';
}

// Rendu de l'équipe
function renderTeam() {
    const teamGrid = document.getElementById('team-grid');
    teamGrid.innerHTML = projectData.team.map(member => createMemberCard(member)).join('');
}

function createMemberCard(member) {
    const roleNames = {
        admin: 'Administrateur',
        developer: 'Développeur',
        designer: 'Designer',
        manager: 'Chef de Projet',
        tester: 'Testeur QA',
        analyst: 'Analyste Business'
    };
    
    return `
        <div class="member-card">
            <div class="member-avatar">${member.avatar}</div>
            <div class="member-name">${member.name}</div>
            <div class="member-role">${roleNames[member.role] || member.role}</div>
            <div class="member-email">${member.email}</div>
            <div class="member-stats">
                <div class="stat">
                    <span class="stat-number">--</span>
                    <span class="stat-label">Assignées</span>
                </div>
                <div class="stat">
                    <span class="stat-number">--</span>
                    <span class="stat-label">Terminées</span>
                </div>
            </div>
        </div>
    `;
}

async function addMember() {
    try {
        const name = document.getElementById('member-name').value;
        const email = document.getElementById('member-email').value;
        const role = document.getElementById('member-role').value;
        
        if (!name.trim() || !email.trim()) {
            showError('Veuillez remplir tous les champs obligatoires');
            return;
        }
        
        const newMember = {
            name: name.trim(),
            email: email.trim(),
            role: role,
            avatar: name.split(' ').map(n => n[0]).join('').toUpperCase()
        };
        
        const result = await apiCall('team', 'POST', newMember);
        
        if (result.id) {
            // Recharger les données
            await loadDataFromAPI();
            renderTeam();
            closeModal('add-member-modal');
            showSuccess(`Nouveau membre ajouté: "${name}"`);
            
            // Réinitialiser le formulaire
            document.getElementById('add-member-form').reset();
        }
        
    } catch (error) {
        console.error('Erreur lors de l\'ajout du membre:', error);
        showError('Erreur lors de l\'ajout du membre');
    }
}

function showAddMemberModal() {
    document.getElementById('add-member-modal').style.display = 'block';
}

// Mise à jour des paramètres
async function updateSettings() {
    try {
        const v1Deadline = document.getElementById('v1-deadline').value;
        const v2Deadline = document.getElementById('v2-deadline').value;
        
        await apiCall('settings', 'PUT', {
            key: 'v1_deadline',
            value: v1Deadline
        });
        
        await apiCall('settings', 'PUT', {
            key: 'v2_deadline',
            value: v2Deadline
        });
        
        projectData.settings.v1Deadline = v1Deadline;
        projectData.settings.v2Deadline = v2Deadline;
        updateDeadlineCountdown();
        showSuccess('Paramètres mis à jour avec succès');
        
    } catch (error) {
        console.error('Erreur lors de la mise à jour des paramètres:', error);
        showError('Erreur lors de la mise à jour des paramètres');
    }
}

// Mise à jour du progrès global
async function updateProgress() {
    updateOverallProgress();
    await updateCategoryProgress();
    renderTeam(); // Mettre à jour les statistiques des membres
}

// Gestion des modales
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Fermer les modales en cliquant à l'extérieur
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Initialiser les dates dans les paramètres
document.addEventListener('DOMContentLoaded', function() {
    // Cette fonction sera appelée après le chargement des données
    setTimeout(() => {
        if (projectData.settings.v1_deadline) {
            document.getElementById('v1-deadline').value = projectData.settings.v1_deadline;
        }
        if (projectData.settings.v2_deadline) {
            document.getElementById('v2-deadline').value = projectData.settings.v2_deadline;
        }
    }, 1000);
});
