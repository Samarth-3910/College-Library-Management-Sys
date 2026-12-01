# Athenaeum — College Library Management System

A clean, modern full-stack College Library Management System built for core library operations, role-based access control, real-time OPAC textbook discovery, and an architectural preview of the RAG Academic Assistant.

---

## Core Modules

1. **Role-Based Authentication (JWT)**
   - Separate Login and Sign Up portals for **Admin (Librarian)** (`/auth/admin`) and **Student** (`/auth/student`).
   - Role-enforced API middleware (`authenticateToken`, `requireRole`) and React `ProtectedRoute` guards.
   - Passwords hashed with `bcryptjs`; stateless 24-hour JWT tokens.

2. **Admin Book Inventory CRUD (`/admin`)**
   - Summary KPI cards (Catalog Titles, Total Volumes, Available on Shelf, Checked Out Copies).
   - Add new textbooks (`Title`, `Author`, `ISBN`, `Subject/Department`, `Shelf Location`, `Total Copies`).
   - Edit book metadata and update available/total copy counts (plus quick `-1` / `+1` copy controls).
   - Delete books with confirmation modal.

3. **Student Live OPAC Catalog (`/student/catalog`)**
   - Responsive real-time search across **Title**, **Author**, **Subject**, and **ISBN**.
   - Filter by **Subject/Department** and **Availability** (`All`, `Available`, `Checked Out`).
   - Live shelf availability indicators (`Available` vs `Checked Out`), shelf rack codes, and a Book Detail modal.

4. **`Ask Academic AI - RAG` Preview (`/student/academic-ai`)**
   - Dedicated tab in the Student sidebar showcasing the 4-stage RAG architecture pipeline (PDF Ingestion & Chunking → Vector Embeddings → Syllabus Retrieval → Grounded LLM Citations) and interactive sample syllabus query previews.

---

## Screenshots

> Add your screenshots inside `docs/screenshots/` using the filenames below (or update the paths).

### Home Page
![Home Page](docs/screenshots/home.png)

### Login Page
![Login Page](docs/screenshots/login.png)

### Student Page
![Student Page](docs/screenshots/student.png)

### Admin Page
![Admin Page](docs/screenshots/admin.png)

---

## Project Structure

```text
College-Library-Management-Sys/
├── package.json                  # Convenience root scripts
├── README.md
├── server/
│   ├── .env                      # Backend port, JWT secret, SQLite DB path
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js              # Express app & API entrypoint
│       ├── db/
│       │   ├── database.js       # SQLite initialization & schema
│       │   └── seed.js           # Seeds 15 Engg/CS textbooks + demo users
│       ├── middleware/
│       │   └── auth.js           # JWT verification & role guards
│       └── routes/
│           ├── auth.js           # Separate Admin & Student auth endpoints
│           └── books.js          # OPAC search & Admin CRUD endpoints
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js            # Proxies /api requests to localhost:5000
    └── src/
        ├── App.jsx
        ├── index.css
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── BookDetailModal.jsx
        │   ├── BookFormModal.jsx
        │   ├── DeleteConfirmModal.jsx
        │   ├── ProtectedRoute.jsx
        │   └── SidebarLayout.jsx
        └── pages/
            ├── PortalLanding.jsx
            ├── AuthPage.jsx
            ├── AdminDashboard.jsx
            ├── StudentCatalog.jsx
            └── AcademicAiPreview.jsx
```

---

## Prerequisites

- **Node.js v22.5+ or v24+** (uses built-in `node:sqlite` — no C++ build tools required)
- **npm v10+**

---

## Setup & Live Demo Commands

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or install each workspace individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Seed the Database (15 Engineering & CS Textbooks + Demo Users)

```bash
cd server
npm run seed
```

To wipe and re-seed from scratch at any time:

```bash
cd server
node --no-warnings src/db/seed.js --reset
```

### 3. Run the Application (Two Terminals)

**Terminal 1 — Start Express API (`http://localhost:5000`):**

```bash
cd server
npm run dev
```

**Terminal 2 — Start React Vite Frontend (`http://localhost:5173`):**

```bash
cd client
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## Demo Credentials

Both login portals include a **"Fill Demo"** button for instant access during live presentations:

| Role | Email | Password | Portal Route |
| :--- | :--- | :--- | :--- |
| **Admin (Librarian)** | `librarian@college.edu` | `Admin@123` | `/auth/admin` |
| **Student** | `student@college.edu` | `Student@123` | `/auth/student` |

You can also register new Admin or Student accounts directly from the **Sign Up** tab on either portal.

---

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health & milestone status |
| `POST` | `/api/auth/admin/signup` | Public | Register Librarian Admin account |
| `POST` | `/api/auth/admin/login` | Public | Sign in to Admin portal |
| `POST` | `/api/auth/student/signup` | Public | Register Student account |
| `POST` | `/api/auth/student/login` | Public | Sign in to Student portal |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user profile |
| `GET` | `/api/books` | Authenticated | Search & filter OPAC catalog (`?search=&subject=&availability=`) |
| `POST` | `/api/books` | Admin only | Add a new book to inventory |
| `PUT` | `/api/books/:id` | Admin only | Update book details or copy availability |
| `DELETE` | `/api/books/:id` | Admin only | Remove a book from inventory |
