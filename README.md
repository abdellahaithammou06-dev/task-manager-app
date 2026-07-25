# Task Manager App

Application de gestion de taches avec authentification, dashboard, statistiques et minuteur Pomodoro.

## Fonctionnalites

- Authentification avec JWT
- Creation, modification, suppression et completion des taches
- Priorites: basse, moyenne, haute
- Deadlines et detection des taches en retard
- Recherche et filtres par statut et priorite
- Tri intelligent, par deadline, priorite, date recente ou titre
- Page statistiques avec graphiques canvas
- Page Pomodoro liee aux taches
- Page profil avec hero premium et statistiques
- Upload d'avatar utilisateur (JPG, PNG, WebP, 2 Mo max)
- Menu utilisateur premium avec glassmorphism
- Notifications toast
- Confirmation avant suppression
- Interface responsive
- Design premium dark
- Rate limiting simple sur connexion/inscription
- Validation basique des emails et mots de passe
- Auto-migration du schema MySQL au demarrage

## Stack

- Backend: Node.js, Express
- Base de donnees: MySQL
- Auth: JWT + bcrypt
- Upload: multer
- Frontend: HTML, CSS, JavaScript vanilla

## Installation

1. Installer les dependances:

```bash
npm install
```

2. Copier le fichier d'environnement:

```bash
cp .env.example .env
```

3. Modifier `.env` avec vos informations MySQL.

4. Importer la base de donnees:

```bash
mysql -u root -p < database/task_manager.sql
```

5. Demarrer le serveur:

```bash
npm run dev
```

L'application sera disponible sur:

```text
http://localhost:5000
```

## Notes base de donnees

Au demarrage, le serveur verifie le schema et cree automatiquement les colonnes manquantes:

- `users.avatar_url` — avatar de l'utilisateur
- `tasks.completed`, `tasks.priority`, `tasks.deadline`
- `tasks.created_at`, `tasks.updated_at`

Cela facilite la mise a jour d'une base deja existante.

## Structure

```text
backend/
  config/
    db.js                # Connexion MySQL
    ensureSchema.js      # Auto-migration du schema
  controllers/
    authController.js    # Login, register, user from token
    taskController.js    # CRUD taches
    userController.js    # Upload avatar
  middlewares/
    authMiddleware.js    # Verification JWT
    rateLimitMiddleware.js
  models/
    taskModel.js         # Requetes SQL taches
    userModel.js         # Requetes SQL utilisateurs
  routes/
    authRoutes.js        # POST /api/auth/login, /register
    taskRoutes.js        # GET/POST/PUT/DELETE /api/tasks
    userRoutes.js        # POST /api/users/me/avatar
  server.js              # Point d'entree Express
frontend/
  css/
    style.css            # Design system complet (dark, glassmorphism)
  js/
    app.js               # Gestion des taches (dashboard)
    auth.js              # Login / register
    pomodoro.js           # Minuteur Pomodoro
    profile.js           # Upload avatar, formulaire profil
    stats.js             # Graphiques canvas
    theme.js             # Forcage dark theme
  pages/
    dashboard.html       # Page principale des taches
    index.html           # Page d'accueil
    login.html           # Connexion
    pomodoro.html        # Minuteur Pomodoro
    profile.html         # Profil utilisateur (hero + formulaire)
    register.html        # Inscription
    stats.html           # Statistiques
  images/                # Fichiers image
  sounds/                # Sons (timer Pomodoro)
database/
  task_manager.sql       # Schema initial
uploads/
  avatars/               # Stockage des avatars uploades
```

## Pages

- `/` — accueil
- `/login` — connexion
- `/register` — inscription
- `/dashboard` — gestion des taches
- `/stats` — statistiques et graphiques
- `/pomodoro` — minuteur Pomodoro
- `/profile` — profil utilisateur avec upload avatar
