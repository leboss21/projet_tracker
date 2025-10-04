# Guide de Déploiement Vercel - Project Tracker

## 🚀 Déploiement sur Vercel

### Prérequis
- Compte Vercel (gratuit)
- Node.js 18+ installé localement
- Base de données cloud (PlanetScale, Supabase, ou Railway)

### Étapes de déploiement

#### 1. Préparation de la base de données cloud

**Option A : PlanetScale (Recommandé)**
1. Créez un compte sur [PlanetScale](https://planetscale.com)
2. Créez une nouvelle base de données
3. Copiez les informations de connexion
4. Importez le fichier `database.sql`

**Option B : Supabase**
1. Créez un compte sur [Supabase](https://supabase.com)
2. Créez un nouveau projet
3. Allez dans Settings > Database
4. Copiez les informations de connexion
5. Importez le fichier `database.sql`

**Option C : Railway**
1. Créez un compte sur [Railway](https://railway.app)
2. Créez une nouvelle base de données MySQL
3. Copiez les informations de connexion
4. Importez le fichier `database.sql`

#### 2. Configuration locale

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp env.example .env.local

# Éditer .env.local avec vos informations de base de données
```

#### 3. Test local

```bash
# Démarrer le serveur de développement
npm run dev

# Ouvrir http://localhost:3000
```

#### 4. Déploiement sur Vercel

**Méthode 1 : Interface Vercel**
1. Allez sur [vercel.com](https://vercel.com)
2. Cliquez sur "New Project"
3. Connectez votre repository GitHub
4. Configurez les variables d'environnement :
   - `DB_HOST` : Votre hôte de base de données
   - `DB_USER` : Votre utilisateur de base de données
   - `DB_PASS` : Votre mot de passe de base de données
   - `DB_NAME` : `project_tracker`
   - `CORS_ORIGINS` : `https://votre-domaine.vercel.app`
5. Cliquez sur "Deploy"

**Méthode 2 : CLI Vercel**
```bash
# Installer Vercel CLI
npm i -g vercel

# Se connecter à Vercel
vercel login

# Déployer
vercel

# Configurer les variables d'environnement
vercel env add DB_HOST
vercel env add DB_USER
vercel env add DB_PASS
vercel env add DB_NAME
vercel env add CORS_ORIGINS
```

### Variables d'environnement requises

```env
DB_HOST=your-database-host
DB_USER=your-database-user
DB_PASS=your-database-password
DB_NAME=project_tracker
CORS_ORIGINS=https://your-domain.vercel.app
NODE_ENV=production
```

### Structure du projet pour Vercel

```
project-tracker/
├── public/                 # Fichiers statiques
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── server.js              # Serveur Express
├── package.json           # Dépendances Node.js
├── vercel.json           # Configuration Vercel
├── database.sql          # Schéma de base de données
└── env.example           # Exemple de variables d'environnement
```

### Fonctionnalités disponibles après déploiement

✅ **API REST complète**
- GET `/api/features` - Récupérer toutes les fonctionnalités
- POST `/api/features` - Ajouter une fonctionnalité
- PUT `/api/features/:id` - Mettre à jour une fonctionnalité
- DELETE `/api/features/:id` - Supprimer une fonctionnalité

✅ **Statistiques en temps réel**
- GET `/api/stats/global` - Statistiques globales
- GET `/api/stats/categories` - Statistiques par catégorie
- GET `/api/stats/overdue` - Fonctionnalités en retard

✅ **Gestion d'équipe**
- GET `/api/team` - Récupérer l'équipe
- POST `/api/team` - Ajouter un membre
- GET `/api/team/:id/stats` - Statistiques d'un membre

✅ **Paramètres et activités**
- GET `/api/settings` - Récupérer les paramètres
- PUT `/api/settings` - Mettre à jour les paramètres
- GET `/api/activities` - Activités récentes

### Optimisations Vercel

- **Edge Functions** : API optimisée pour la performance globale
- **Automatic HTTPS** : Certificats SSL automatiques
- **CDN** : Distribution mondiale du contenu statique
- **Serverless** : Mise à l'échelle automatique
- **Monitoring** : Analytics et logs intégrés

### Monitoring et logs

```bash
# Voir les logs en temps réel
vercel logs

# Voir les métriques
vercel analytics
```

### Sauvegarde et restauration

```bash
# Sauvegarde de la base de données (depuis votre fournisseur cloud)
# Restauration via l'interface de votre fournisseur de base de données
```

### Mise à jour

```bash
# Mise à jour du code
git push origin main

# Vercel déploie automatiquement
```

### Support et dépannage

**Problèmes courants :**

1. **Erreur de connexion à la base de données**
   - Vérifiez les variables d'environnement
   - Assurez-vous que la base de données est accessible depuis Vercel

2. **Erreur CORS**
   - Vérifiez la variable `CORS_ORIGINS`
   - Ajoutez votre domaine Vercel

3. **Timeout des fonctions**
   - Les fonctions Vercel ont une limite de 30 secondes
   - Optimisez les requêtes de base de données

**Ressources :**
- [Documentation Vercel](https://vercel.com/docs)
- [PlanetScale Docs](https://planetscale.com/docs)
- [Supabase Docs](https://supabase.com/docs)

---

## 🎉 Votre Project Tracker est maintenant déployé !

Accédez à votre application via l'URL fournie par Vercel et commencez à suivre votre projet de plateforme de réservation !
