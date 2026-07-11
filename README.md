# 📚 Timetable System

A web-based timetable management system with admin, teacher, and student roles.  
Runs fully in the browser using `localStorage` — no server required for the live demo.

**🔗 Live Demo:** https://college-timetable-assistant.ai.studio/

---

## Demo credentials

| Role    | Username  | Password     |
|---------|-----------|--------------|
| Admin   | `admin`   | `admin123`   |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Admins can add, edit, and delete classes. Teachers and students can view the timetable.

---

## Features

- Login / Sign-up with role selection (Admin · Teacher · Student)
- Dashboard with live stats and today's schedule
- Full weekly timetable with day-colour badges
- Add / Edit / Delete classes (admin only)
- Day + keyword filter on the timetable page
- Toast notifications and loading states
- Mobile-responsive with hamburger nav
- Works offline — all data stored in `localStorage`
- Optional Node/Express + MySQL backend (auto-detected on `localhost`)

---

## Run locally (static — no backend)

Just open `index.html` in any browser, or serve it with VS Code's **Live Server** extension:

1. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension in VS Code.
2. Right-click `index.html` → **Open with Live Server**.
3. The app opens at `http://127.0.0.1:5500`.

---

## Run locally (with the Node/Express + MySQL backend)

### Prerequisites
- Node.js ≥ 16
- MySQL 8+

### Steps

```bash
# 1. Create the database
mysql -u root -p < database/timetable.sql

# 2. Install backend dependencies
cd backend
npm install

# 3. Configure environment (copy the example and fill in your DB credentials)
copy .env.example .env
# Edit backend/.env — set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET

# 4. Seed demo users (hashes passwords correctly)
npm run seed

# 5. Start the server
npm start
# Server runs at http://localhost:5000
# Open http://localhost:5000 in your browser
```

The frontend auto-detects the backend on `localhost:5000`.  
If the backend is unreachable it silently falls back to `localStorage`.

---

## Deploy to GitHub Pages (static mode)

1. Push this repository to GitHub.
2. Go to **Settings → Pages** in your repository.
3. Under **Branch**, select `main` (or `master`) and folder `/` (root). Click **Save**.
4. GitHub Pages will publish the site — the URL will be:  
   `https://srinathms23.github.io/Timetable-System/`

> The backend is not deployed in this mode — the app runs entirely in `localStorage`.

---

## Project structure

```
Timetable-System/
├── index.html          # Splash / redirect page
├── login.html          # Login & sign-up
├── dashboard.html      # Dashboard with stats & today's schedule
├── timetable.html      # Full weekly timetable (CRUD for admins)
├── script.js           # Frontend API layer (backend + localStorage fallback)
├── style.css           # All styles
├── database/
│   └── timetable.sql   # MySQL schema + seed data
└── backend/
    ├── server.js       # Express app
    ├── db.js           # MySQL connection pool
    ├── routes/api.js   # API routes
    ├── controllers/    # Auth + timetable controllers
    ├── middleware/     # JWT auth middleware
    ├── seed.js         # Seeds demo users with bcrypt hashes
    └── package.json
```
  srinath
---

## Tech stack

**Frontend:** Vanilla HTML · CSS · JavaScript (no frameworks)  
**Backend (optional):** Node.js · Express · MySQL · bcryptjs · jsonwebtoken  
**Fonts:** Inter · Fraunces · IBM Plex Mono (Google Fonts)
