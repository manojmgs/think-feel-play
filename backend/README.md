# PequeMente Backend API

Express.js + MariaDB backend for the PequeMente learning platform.

## Quick Start

### Using Docker (Recommended)

```bash
# From project root
docker-compose up -d

# View logs
docker-compose logs -f backend

# Access:
# - API: http://localhost:3001
# - Database Admin: http://localhost:8081 (Adminer)
```

### Local Development (without Docker)

1. **Install MariaDB** locally or use a remote instance

2. **Setup environment:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Run migrations (creates tables):**
   ```bash
   # Tables are auto-created by Sequelize sync in dev mode
   # For production, use the SQL files in sql/init/
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Health Check
- `GET /health` - Service health status

### Users (requires auth)
- `GET /api/v1/users/me` - Get current user
- `PUT /api/v1/users/me` - Update current user
- `POST /api/v1/users/register-fcm` - Register FCM token

### Profiles (requires auth)
- `GET /api/v1/profiles` - List profiles for current user
- `POST /api/v1/profiles` - Create new profile
- `GET /api/v1/profiles/:id` - Get profile
- `PUT /api/v1/profiles/:id` - Update profile
- `DELETE /api/v1/profiles/:id` - Soft delete profile
- `GET /api/v1/profiles/:id/stats` - Get profile statistics

### Game Sessions (requires auth)
- `GET /api/v1/sessions` - List sessions
- `POST /api/v1/sessions` - Start new session
- `PUT /api/v1/sessions/:id` - Update/complete session
- `POST /api/v1/sessions/:id/questions` - Record question attempts

### Assignments (requires auth)
- `GET /api/v1/assignments` - List assignments
- `POST /api/v1/assignments` - Create assignment (teacher only)
- `PUT /api/v1/assignments/:id` - Update assignment
- `POST /api/v1/assignments/:id/submit` - Submit assignment
- `POST /api/v1/assignments/:id/grade` - Grade submission (teacher only)

### Custom Questions (requires auth)
- `GET /api/v1/questions/custom` - List custom questions
- `POST /api/v1/questions/custom` - Create custom question
- `PUT /api/v1/questions/custom/:id` - Update question
- `DELETE /api/v1/questions/custom/:id` - Archive question
- `GET /api/v1/questions/history/:profileId` - Get question history
- `GET /api/v1/questions/pool` - Get available questions (with anti-repetition)

### Analytics (requires auth)
- `POST /api/v1/analytics/event` - Track event
- `GET /api/v1/analytics/summary` - Get analytics summary
- `GET /api/v1/analytics/profile/:id` - Get profile analytics

### Notifications (requires auth)
- `GET /api/v1/notifications` - List notifications
- `POST /api/v1/notifications` - Create notification
- `PUT /api/v1/notifications/:id/read` - Mark as read
- `PUT /api/v1/notifications/read-all` - Mark all as read

## Authentication

All protected endpoints require Firebase ID token in Authorization header:

```
Authorization: Bearer <firebase-id-token>
```

### Development Bypass

In development mode with `ALLOW_DEV_BYPASS=true`, you can bypass auth with:

```
X-Dev-Bypass: true
X-Dev-UID: dev_user_001
X-Dev-Email: dev@pequemente.com
X-Dev-Role: parent
```

## Database Schema

See `sql/init/001_schema.sql` for complete schema.

### Main Tables
- `users` - Firebase-linked user accounts
- `profiles` - Kid profiles (up to 10 per parent)
- `game_sessions` - Individual game plays
- `question_history` - Anti-repetition tracking
- `teacher_students` - Teacher-student relationships
- `assignments` - Teacher assignments
- `assignment_submissions` - Assignment submissions
- `custom_questions` - Teacher/parent created questions
- `analytics_events` - Event tracking
- `notifications` - Push notification logs

## Project Structure

```
backend/
├── src/
│   ├── app.ts              # Express app entry
│   ├── config/
│   │   ├── database.ts     # Sequelize config
│   │   └── firebase-admin.ts
│   ├── middleware/
│   │   ├── authMiddleware.ts
│   │   └── errorHandler.ts
│   ├── models/             # Sequelize models
│   │   ├── index.ts
│   │   ├── User.ts
│   │   ├── Profile.ts
│   │   └── ...
│   └── routes/             # API routes
│       ├── users.ts
│       ├── profiles.ts
│       └── ...
├── sql/
│   └── init/               # Database initialization
│       ├── 001_schema.sql
│       └── 002_seed_data.sql
├── config/                 # Runtime config (mount in Docker)
├── package.json
├── tsconfig.json
└── Dockerfile
```

## Deployment

### Hostinger VPS

1. SSH into your VPS
2. Install Docker and Docker Compose
3. Clone repository
4. Create `.env` with production credentials
5. Add Firebase service account JSON to `backend/config/`
6. Run `docker-compose -f docker-compose.prod.yml up -d`

See `docs/HOSTINGER_DEPLOYMENT.md` for detailed instructions.
