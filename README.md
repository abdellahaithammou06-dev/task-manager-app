# Task Manager App

Application de gestion de taches avec authentification, dashboard, statistiques et minuteur Pomodoro.

## Fonctionnalites

- Authentification avec JWT
- Creation, modification, suppression et completion des taches
- Priorites: basse, moyenne, haute
- Deadlines et detection des taches en retard
- Rappels date/heure sur les taches
- Categories par utilisateur: Travail, Etudes, Personnel
- Tags sur les taches
- Recherche et filtres par statut, priorite et categorie
- Tri intelligent, par deadline, priorite, date recente ou titre
- Page statistiques avec graphiques canvas
- Page Pomodoro liee aux taches
- Page profil pour modifier nom, email et mot de passe
- Gestion rapide des categories depuis le dashboard
- Vue Kanban: a faire, en retard, terminees
- Drag and drop Kanban pour terminer ou rouvrir une tache
- Page calendrier pour visualiser deadlines et rappels
- Notifications toast
- Confirmation avant suppression
- Theme clair/sombre
- Interface responsive
- Rate limiting simple sur connexion/inscription
- Validation basique des emails et mots de passe

## Stack

- Backend: Node.js, Express
- Base de donnees: MySQL
- Auth: JWT + bcrypt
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

Au demarrage, le serveur verifie aussi le schema et cree automatiquement les tables/colonnes manquantes pour:

- `categories`
- `task_tags`
- `tasks.category_id`
- `tasks.reminder_at`

Cela facilite la mise a jour d'une base deja existante.

## Structure

```text
backend/
  config/
  controllers/
  middlewares/
  models/
  routes/
frontend/
  css/
  js/
  pages/
database/
```

## Pages

- `/` accueil
- `/login` connexion
- `/register` inscription
- `/dashboard` taches
- `/calendar` calendrier
- `/stats` statistiques
- `/pomodoro` minuteur Pomodoro
- `/profile` profil utilisateur
