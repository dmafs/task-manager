# Task Manager 📋

A full-stack task management application built with React and Node.js, featuring user authentication, task CRUD operations, and email-based password recovery.

---

## Tech Stack

### Frontend

- React 18 + Vite
- React Router DOM
- Tailwind CSS
- Axios
- Lucide React (icons)
- React Hot Toast

### Backend

- Node.js + Express
- MySQL2
- JWT (jsonwebtoken)
- bcryptjs
- Nodemailer
- dotenv

---

## Features

- **Authentication** — Register and login with JWT. Protected routes on both frontend and backend.
- **Password validation** — Minimum 6 characters, must include letters, numbers, and a special character.
- **Password recovery** — Real email sent via Gmail SMTP with a secure reset link (expires in 1 hour).
- **Task management** — Full CRUD: create, read, update, and delete tasks.
- **Priorities** — Low, Medium, High with color-coded badges.
- **Due dates** — Optional due date per task with visual indicators: upcoming (blue), due today (orange), overdue (red).
- **Inline editing** — Edit any task directly from the dashboard without leaving the page.
- **Stats dashboard** — Live counters for total, completed, pending, and high-priority tasks.
- **Delete confirmation** — Toast-based confirmation before permanently deleting a task.

---

## Validations

### Register & Login

| Field | Rules |
|-------|-------|
| Name | Required, minimum 2 characters |
| Email | Required, valid email format, must be unique |
| Password | Min 6 characters, must contain at least one letter, one number, and one special character (`!@#$%^&*`) |

### Password recovery

| Step | Rules |
|------|-------|
| Forgot password | Email must be valid format. Always returns the same response (prevents user enumeration) |
| Reset password | Token must exist and not be expired (1 hour limit). New password must meet the same rules as registration. Token is deleted after use |

### Tasks

| Field | Rules |
|-------|-------|
| Title | Required, cannot be empty |
| Description | Optional, free text |
| Priority | Must be `low`, `medium`, or `high`. Defaults to `medium` |
| Status | Must be `pending`, `in_progress`, or `completed`. Defaults to `pending` |
| Due date | Optional. Cannot be a past date (validated on both frontend and backend). Format: `YYYY-MM-DD` |

### Frontend live feedback

- Password requirements shown in real time as the user types (green ✅ / red ❌ per rule)
- Due date input blocks past dates via `min` attribute and shows an inline error if the user types one manually
- Save button is disabled if the title is empty or the due date is invalid

---

## 📁 Project Structure

```md

task-manager/
├── backend/
│   └── src/
│       ├── config/
│       │   └── database.js        # MySQL connection pool
│       ├── controllers/
│       │   ├── authController.js  # Register, login, forgot/reset password
│       │   └── taskController.js  # CRUD operations
│       ├── middlewares/
│       │   └── authMiddleware.js  # JWT verification
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── taskRoutes.js
│       ├── services/
│       │   └── emailService.js    # Nodemailer setup
│       └── index.js
│
└── frontend/
    └── src/
        ├── components/
        │   ├── DashboardHeader.jsx
        │   ├── StatsGrid.jsx
        │   ├── TaskForm.jsx
        │   ├── TaskList.jsx
        │   └── TaskCard.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── ForgotPassword.jsx
        │   └── ResetPassword.jsx
        ├── services/
        │   └── api.js
        └── App.jsx
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- MySQL

### 1. Clone the repository

```bash
git clone https://github.com/your-username/task-manager.git
cd task-manager
```

### 2. Database setup

Create a MySQL database and run the following SQL:

```sql
CREATE DATABASE task_manager;
USE task_manager;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_manager
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:5173
```

> **Note:** `EMAIL_PASS` must be a Gmail App Password, not your regular Gmail password.
> Generate one at: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)

```bash
npm run dev
```

### 4. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

---

## API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/forgot-password` | Send password reset email |
| POST | `/api/auth/reset-password` | Reset password with token |

### Tasks *(require Authorization header)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks for the logged-in user |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

---

## Security

- Passwords are hashed with **bcryptjs** (10 salt rounds)
- Authentication uses **JWT** tokens with 24h expiration
- Password reset tokens expire after **1 hour** and are deleted after use
- The forgot-password endpoint always returns the same message regardless of whether the email exists, to prevent user enumeration attacks

---

## Screenshots

> Add screenshots of your app here

```md
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Edit Task](screenshots/edit-task.png)
```

---

## Author

**Aura Maria Fierro**  
