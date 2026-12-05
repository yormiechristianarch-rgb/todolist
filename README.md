# TaskFlow — Full-Stack Todo List Management System

A complete, production-ready task management application built with React, Node.js, Express, and PostgreSQL.

---

## Features

**Authentication**
- User registration with full name, email, and password
- Secure login with JWT stored in HttpOnly cookies
- Protected routes — unauthenticated users are redirected to login
- Logout clears session on both server and client

**Task Management**
- Create, read, update, and delete tasks
- Set priority (low / medium / high) and due date
- Mark tasks complete or reopen them
- Filter by status, priority, and free-text search
- Sort by newest, oldest, or due date
- Overdue task indicators

**Dashboard**
- Live statistics: total, completed, pending, overdue
- Task completion progress bar
- Recent tasks table
- Upcoming deadlines (next 7 days)
- Quick-add task button

**Profile & Settings**
- Edit full name and email
- Change password with current-password verification
- Light / dark / system theme switcher
- Notification preferences (persisted in localStorage)

**Design**
- SaaS-style responsive layout with collapsible sidebar
- Light and dark mode
- Toast notifications
- Confirmation dialogs
- Empty states
- Loading spinners

---

## Technology Stack

| Layer       | Technology                                   |
|-------------|----------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, Axios, React Router v6, Lucide React |
| Backend     | Node.js, Express.js, REST API, JWT, bcryptjs |
| Database    | PostgreSQL, node-postgres (pg)               |
| Auth        | JWT (HttpOnly cookie + Bearer token fallback)|
| Security    | Helmet, CORS, express-rate-limit, express-validator |
| Hosting     | Frontend → Vercel, Backend → Render, DB → Render PostgreSQL |
| Source      | Git, GitHub                                  |

---

## Project Structure

```
todolist/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/        # Button, Input, Select, Modal, Toast, Badge, Spinner, EmptyState, ConfirmDialog
│   │   │   ├── dashboard/     # StatsCard, ProgressBar
│   │   │   ├── tasks/         # TaskCard, TaskForm, TaskFilters
│   │   │   └── layout/        # Sidebar, Header
│   │   ├── context/           # AuthContext, ThemeContext
│   │   ├── hooks/             # useTodos, useDashboard
│   │   ├── layouts/           # AppLayout, AuthLayout, ProtectedLayout
│   │   ├── pages/             # Login, Register, Dashboard, Tasks, Profile, Settings, NotFound
│   │   ├── services/          # api.js (Axios), authService, todoService, userService
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── .env.example
│
├── backend/
│   ├── src/
│   │   ├── config/            # database.js (pg Pool)
│   │   ├── controllers/       # authController, userController, todoController, dashboardController
│   │   ├── middleware/        # auth.js, errorHandler.js, validate.js
│   │   ├── routes/            # authRoutes, userRoutes, todoRoutes, dashboardRoutes
│   │   ├── services/          # authService, todoService
│   │   ├── utils/             # jwt.js, response.js
│   │   └── server.js
│   ├── migrations/
│   │   └── init.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## Screenshots

> Add screenshots here after deployment.

| Login | Dashboard | Tasks |
|-------|-----------|-------|
| _(screenshot)_ | _(screenshot)_ | _(screenshot)_ |

---

## Local Development

### Prerequisites

- Node.js >= 18
- PostgreSQL (local instance or Render free tier)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/yormiechristianarch-rgb/todolist.git
cd todolist
```

### 2. PostgreSQL Setup

Create a database:

```sql
CREATE DATABASE todolist_db;
```

Or use an existing PostgreSQL connection string.

### 3. Configure backend environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/todolist_db
JWT_SECRET=your_super_secret_key_at_least_32_chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### 4. Install backend dependencies and run migrations

```bash
cd backend
npm install
npm run migrate
```

The migration script creates the `users` and `todos` tables, indexes, and auto-update triggers automatically.

### 5. Start the backend server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

The API will be available at `http://localhost:5000`.  
Health check: `http://localhost:5000/api/health`

### 6. Configure frontend environment

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### 7. Install frontend dependencies and start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Reference

### Authentication

| Method | Endpoint              | Auth | Description              |
|--------|-----------------------|------|--------------------------|
| POST   | /api/auth/register    | No   | Register new user        |
| POST   | /api/auth/login       | No   | Login and receive token  |
| POST   | /api/auth/logout      | No   | Clear session cookie     |
| GET    | /api/auth/me          | Yes  | Get current user         |

### Users

| Method | Endpoint                   | Auth | Description          |
|--------|----------------------------|------|----------------------|
| GET    | /api/users/profile         | Yes  | Get profile          |
| PUT    | /api/users/profile         | Yes  | Update profile       |
| PUT    | /api/users/change-password | Yes  | Change password      |

### Todos

| Method | Endpoint                | Auth | Description              |
|--------|-------------------------|------|--------------------------|
| GET    | /api/todos              | Yes  | List tasks (filterable)  |
| POST   | /api/todos              | Yes  | Create task              |
| GET    | /api/todos/:id          | Yes  | Get single task          |
| PUT    | /api/todos/:id          | Yes  | Update task              |
| PATCH  | /api/todos/:id/status   | Yes  | Update status only       |
| DELETE | /api/todos/:id          | Yes  | Delete task              |

**GET /api/todos query parameters:**

| Param    | Values                        | Description            |
|----------|-------------------------------|------------------------|
| status   | pending, completed            | Filter by status       |
| priority | low, medium, high             | Filter by priority     |
| search   | any string                    | Search by title        |
| sort     | newest, oldest, due_date      | Sort order             |

### Dashboard

| Method | Endpoint              | Auth | Description             |
|--------|-----------------------|------|-------------------------|
| GET    | /api/dashboard/stats  | Yes  | Aggregated statistics   |

### Health

| Method | Endpoint     | Auth | Description               |
|--------|--------------|------|---------------------------|
| GET    | /api/health  | No   | Server and DB health check|

---

## Deployment

### Render — PostgreSQL Database

1. Create a new **PostgreSQL** service in Render.
2. Copy the **Internal Database URL** (use this for the backend if on the same Render region).
3. Copy the **External Database URL** for running migrations from your local machine.

### Render — Backend Web Service

1. Create a new **Web Service** in Render.
2. Connect to your GitHub repository.
3. Set the following:

   | Field          | Value                       |
   |----------------|-----------------------------|
   | Root Directory | `backend`                   |
   | Build Command  | `npm install`               |
   | Start Command  | `npm start`                 |

4. Add environment variables:

   ```
   PORT=5000
   NODE_ENV=production
   DATABASE_URL=<Render Internal PostgreSQL URL>
   JWT_SECRET=<strong random secret>
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=https://your-app.vercel.app
   ```

5. After first deploy, run migrations by temporarily setting the start command to:
   ```
   node migrations/init.js && npm start
   ```
   Then revert to `npm start` after migrations succeed.

6. Verify: `https://your-backend.onrender.com/api/health`

### Vercel — Frontend

1. Import the GitHub repository into Vercel.
2. Set the following:

   | Field             | Value          |
   |-------------------|----------------|
   | Root Directory    | `frontend`     |
   | Framework         | Vite           |
   | Build Command     | `npm run build`|
   | Output Directory  | `dist`         |

3. Add environment variable:

   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```

4. Deploy. The `vercel.json` SPA rewrite rule ensures all routes load correctly on refresh.

---

## Security Notes

- Passwords are hashed with bcryptjs (12 rounds).
- JWTs are stored in HttpOnly, Secure, SameSite cookies in production.
- A Bearer token fallback is provided in the Authorization header for cross-origin scenarios.
- All private routes require a valid JWT.
- Users can only access their own tasks (server-side authorization checks on every query).
- SQL injection is prevented with parameterized queries throughout.
- Rate limiting is applied to login and register endpoints (20 requests per 15 minutes).
- Helmet sets secure HTTP headers on every response.
- `.env` files are excluded from Git via `.gitignore`.

---

## GitHub Repository

[https://github.com/yormiechristianarch-rgb/todolist](https://github.com/yormiechristianarch-rgb/todolist)

---

## License

MIT
