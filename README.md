# 🌐 CommunityConnect: Unified District Hub

CommunityConnect is a modern, full-stack SaaS-style municipal platform that fuses local issue reporting, peer-to-peer skill exchanges, and NGO volunteer matchmaking into a single, cohesive glassmorphic web dashboard.

Built using **React (Vite) + Tailwind CSS** on the frontend, and **Express + Socket.IO + MongoDB** on the backend, the system features a premium glass-morphic visual grid, harmonized dark/light themes, custom vector SVG maps, dynamic canvas counters, and automated gamification.

---

## 💎 Premium SaaS Design System

- **Frosted Glassmorphism**: Tailored blurs (`backdrop-blur-lg`), glowing neon gradient highlight rings, and sliding card transitions.
- ** Harmonious Light/Dark Themes**: Integrated Slate dark mode (`bg-slate-950`) and soft pastel light mode vectors.
- **Custom Interactive SVG GIS Map**: A lightweight, responsive, and 100% reliable municipal coordinate grid. Drop pins, review heatmaps, and audit incident details with **zero third-party map loader dependencies or API keys**.
- **Responsive Flex grids**: Collapsing slide sidebars built to fit mobile drawers.

---

## 📦 Zero-Setup Architecture (Dual-Mode Engine)

To enable instant, zero-setup developer previews, the backend implements automated fail-safes if cloud credentials are left blank:
1. **Database Fallback**: Automatically connects to local/cloud **MongoDB**, but falls back to a built-in **Local JSON File Database** (`server/local_db/`) if `MONGO_URI` is omitted.
2. **Storage Fallback**: Connects to **Cloudinary** for image uploads, but falls back to **Disk Storage** (`server/public/uploads/`) if credentials are blank.
3. **Interactive Maps**: Custom local vector SVGs remove dependencies on key-restricted systems like Google Maps.

---

## 🔑 Tester Sandbox HUD

In the Login Portal (`/login`), the dashboard includes a **Tester Sandbox HUD** which allows you to bypass registrations entirely. Instantly enter and explore our role-specific panels in one click:
- **Demo Citizen**: View logged hazards, browse matching swap proposals (AI matching score), and check earned reputation badge lists.
- **Demo Volunteer**: View community gigs boards, audit completed projects, browse civic leaderboards, and enter the **Certificates Vault** to print/download completion plaques.
- **Demo NGO Admin**: Publish campaigns (urgency tags, date/time, volunteer targets), review applicant profiles, and approve service hours.
- **Demo Gov Admin**: Audit the master district coordinate list, monitor civic heatmaps, check status resolutions (donut/bar graphs), and dispatch field crews.

---

## 📂 Folder Directory Structure

```text
/local-issue-reporter/
├── package.json                   # Root orchestrator scripts (Dev concurrently)
├── README.md                      # Setup & instructions documentation
├── client/                        # React Frontend (Vite + Tailwind v3)
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Light pathname router
│       ├── index.css              # Custom variables & glass classes
│       ├── context/               # Theme, Auth, and Socket websocket states
│       ├── components/            # Shared Navbar, Sidebar dashboard layouts
│       │   └── ui/                # Custom Card, Button, Input, Map, Chart SVGs
│       └── pages/                 # Landing, About, Auth, Dashboards, and Gigs
└── server/                        # Express Backend Node API
    ├── package.json
    ├── server.js                  # Express gateway and Socket.IO hubs
    ├── config/                    # Dual DB adapter and Multer fallback config
    ├── models/                    # Unified DualModel schemas (User, Issue, etc.)
    ├── controllers/               # API endpoints processing logics
    └── routes/                    # Protected API router channels
```

---

## 🚀 Quick Start Guide

Follow these steps to launch the application locally.

### 1. Requirements
Ensure you have **Node.js** (v18+) and **npm** installed on your workstation.

### 2. Scaffold Directories & Dependencies
From the root workspace folder, run the automated installation sequence:
```bash
npm run install-all
```
*This command triggers installations across the root workspace, `/server`, and `/client` directories.*

### 3. Launch Concurrently (Dev Mode)
Boot both the React front-end and the Express backend simultaneously with a single command:
```bash
npm run dev
```
*Once booted:*
- **React Frontend**: `http://localhost:5173`
- **Express Backend API**: `http://localhost:5000`

---

## 🌐 Complete API Directory

### 🔐 Auth Route Panel (`/api/auth`)
- `POST /register`: Registers a new user (hashes password, issues JWT).
- `POST /login`: Log in (verifies password, issues JWT).
- `GET /me`: Returns authenticated profile details (JWT protected).

### 📢 Local Hazards Panel (`/api/issues`)
- `POST /`: Submit a civic report (takes title, coords, description, files). **Runs local AI Image Classification simulator**.
- `GET /`: Lists all incidents with category/status search filters.
- `GET /analytics`: Audits resolution statuses (Donut) and category frequency (Bar) coordinates.
- `POST /:id/upvote`: Upvote toggles (awards original reporter reputation score points).
- `POST /:id/comments`: Post comments onto incident audit threads.
- `PUT /:id/status`: Updates status (`Pending` -> `In Progress` -> `Resolved`) and logs work orders (Gov Admin only).

### 🧠 Skill Exchanges Panel (`/api/skills`)
- `POST /profile`: Setup skills offered, wanted, and availability.
- `GET /profiles`: Returns district profiles. **Computes AI cross-interest match percentages**.
- `POST /requests`: Initiates swap request.
- `GET /requests`: Returns received and sent swap proposals.
- `PUT /requests/:id`: Updates status (`Accepted`, `Rejected`, `Completed`).
- `POST /requests/:id/chat`: Real-time chat messages between matched swapping users.
- `POST /requests/:id/schedule`: Book session dates, times, and Zoom/physical coordinates directly inside chat logs.

### 🤝 NGO Volunteering Panel (`/api/volunteers`)
- `POST /events`: Publish campaign opportunities with urgency classes (NGO only).
- `GET /events`: Lists campaigns sorted by urgency weights.
- `POST /events/:id/apply`: Volunteer application submission.
- `PUT /applications/:id`: Approve candidate or mark completed, registering service hours and awarding gamification badges (NGO only).
- `GET /leaderboard`: Ranks volunteers by logged hours.
- `GET /certificates/:id`: Generates certified digital signature details.

---

## ☁️ Deployment Guidelines

### 📦 GitHub Repository Scaffolding
Initialize a fresh Git workspace and commit the codebase:
```bash
git init
git add .
git commit -m "feat: Initial CommunityConnect release"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 🚀 Deploying to Render.com (Unified Setup)
Render.com is perfect for full-stack Node monorepos:
1. **Deploying the Backend Service**:
   - Create a **Web Service** on Render.
   - Point to your GitHub repo.
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add Environment Variables: `PORT`, `JWT_SECRET`, `MONGO_URI` (optional), `CLOUDINARY_CLOUD_NAME` (optional).
2. **Deploying the Frontend Client**:
   - Create a **Static Site** on Render.
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Publish Directory: `dist`
   - If deploying backend first, edit the `API_BASE_URL` parameter in `client/src/context/AuthContext.jsx` to point to your live Render Web Service URL!
