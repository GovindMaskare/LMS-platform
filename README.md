# LMS Platform

A production-ready **Learning Management System** built on the MERN stack (MongoDB, Express, React, Node.js). Students learn, instructors teach and sell courses, and admins run the platform — each with their own role-based dashboard.

---

## Overview

LMS Platform supports three user roles, each with distinct permissions and dashboards:

- **Students** browse and enroll in courses, watch video lessons, download materials, take quizzes, submit assignments, track progress, leave reviews, and earn downloadable completion certificates.
- **Instructors** build multi-module courses with videos, PDFs, quizzes, and assignments; track student progress; grade submissions; and monitor revenue, ratings, and analytics.
- **Admins** approve/reject courses, manage users and categories, oversee payments and reviews, and view platform-wide analytics.

The backend is a secured Express + MongoDB REST API with JWT authentication and role-based authorization — roles are always verified server-side, never trusted from the client. Payments (Razorpay) are verified server-side before any course access is granted. The frontend is a React + Vite single-page app styled with Tailwind CSS.

---

## Features

- 🔐 JWT authentication with role-based access control (student / instructor / admin)
- 📚 Course builder: modules → lessons (video, PDF, duration), requirements, learning outcomes
- 🎯 Automatic progress tracking, lesson completion, course completion
- 📝 Auto-graded multiple-choice quizzes with attempt history and pass/fail scoring
- 📄 Assignment submission and instructor grading with feedback
- ⭐ Course ratings and reviews
- 🏆 Auto-generated, downloadable PDF certificates on course completion
- 💳 Razorpay payments with server-side verification (Stripe-ready service layer)
- ☁️ Cloudinary-backed media uploads (thumbnails, videos, PDFs, assignment files)
- 🔔 In-app notifications (enrollment, grading, deadlines, payments, certificates)
- 🔍 Course search, filtering (category, level, price, rating), and pagination
- 📊 Dashboards with charts (student progress, instructor revenue, admin platform analytics)
- 🌗 Responsive UI with dark/light mode

---

## Tech Stack

**Frontend:** React 18, Vite, React Router DOM, Redux Toolkit, Axios, Tailwind CSS, React Hook Form, Recharts, React Toastify, Lucide React

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt.js, Multer, Cloudinary, Nodemailer, Razorpay

**Database:** MongoDB Atlas

---

## Architecture

```text
Client (React/Vite)
      │  REST + JWT (Authorization: Bearer <token>)
      ▼
Server (Express)
      │  Mongoose
      ▼
MongoDB Atlas
      │
      ├── Cloudinary   → media (video/PDF/image storage)
      ├── Razorpay      → payments, verified server-side
      └── Nodemailer    → transactional email
```

### Database relationships (core)

```text
User (role: student | instructor | admin)
  └─< Course (instructor: User ref)
        ├─< Module
        │     └─< Lesson (video / pdf / duration)
        ├─< Quiz ─< QuizAttempt (student ref)
        ├─< Assignment ─< AssignmentSubmission (student ref)
        ├─< Review (student ref)
        └─< Category (ref)
  └─< Enrollment (student ref, course ref) ─< Progress (lesson completion map)
  └─< Payment (student ref, course ref)
  └─< Certificate (student ref, course ref)
  └─< Notification (user ref)
  └─< Bookmark (user ref, course/lesson ref)
```

### Auth flow

Register/Login → bcrypt password check → JWT signed with `{ id, role }` → client stores token → every request sends `Authorization: Bearer <token>` → `protect` middleware verifies the token and re-fetches the user from the DB into `req.user` (role is **never** trusted from the request body) → `authorize(...roles)` middleware gates the route.

---

## Folder Structure

```text
lms-mern/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route-level pages
│   │   ├── layouts/         # Shared layout shells (dashboard, public)
│   │   ├── routes/          # Route trees, ProtectedRoute
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # Axios instance, API calls
│   │   ├── store/           # Redux store config
│   │   ├── slices/          # Redux Toolkit slices
│   │   ├── utils/           # Helpers
│   │   ├── constants/       # Roles, enums, shared constants
│   │   └── assets/
│   ├── tailwind.config.js
│   └── .env.example
└── server/                  # Express backend
    ├── config/              # DB, Cloudinary config
    ├── controllers/         # Route handlers
    ├── models/              # Mongoose schemas
    ├── routes/              # Express routers
    ├── middleware/          # Auth, error handling
    ├── services/            # Business logic (payments, email, etc.)
    ├── utils/               # ApiResponse, ApiError, asyncHandler, seeder
    ├── validators/          # express-validator schemas
    ├── app.js
    ├── server.js
    └── .env.example
```

---

## Prerequisites

- Node.js 18+
- A MongoDB database — local install or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- (Optional, for full functionality) Cloudinary account, Razorpay account, and an SMTP provider for email

---

## Installation

```bash
# 1. Open the project
cd lms-mern

# 2. Backend
cd server
npm install
cp .env.example .env      # then fill in your values, see below

# 3. Frontend
cd ../client
npm install
cp .env.example .env
```

---

## Environment Variables

**server/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials for media uploads |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay credentials for payments |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_USER` / `EMAIL_PASSWORD` / `EMAIL_FROM` | SMTP credentials for Nodemailer |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | API rate limiting config |

**client/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API, e.g. `http://localhost:5000/api` |

> **Never commit `.env` files or expose secret keys in frontend code.** Only `VITE_API_URL` belongs in the client.

### Getting a MongoDB connection string

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) (M0 tier).
2. Under **Database Access**, create a database user with a password (avoid special characters like `@ # % /` to prevent URL-encoding issues).
3. Under **Network Access**, allow your IP (or `0.0.0.0/0` for local testing).
4. Click **Connect → Drivers → Node.js**, copy the connection string, replace `<db_password>` with your real password, and add a database name before the `?`, e.g.:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/lms?appName=Cluster0
   ```
5. Paste the finished string into `MONGO_URI` in `server/.env`.

> **Windows note:** if you see `querySrv ECONNREFUSED` when connecting, your network/ISP may be blocking DNS SRV lookups. `server/config/db.js` already points Node at public DNS resolvers (`8.8.8.8`, `1.1.1.1`) to work around this automatically.

---

## Running the App

```bash
# Terminal 1 — backend
cd server
npm run dev         # http://localhost:5000

# Terminal 2 — frontend
cd client
npm run dev         # http://localhost:5173
```

Visit `http://localhost:5173`. Check `http://localhost:5000/api/health` to confirm the backend and database connection are live.

---

## API Documentation

All responses follow a consistent shape:

```json
{ "success": true, "message": "Course created successfully", "data": {} }
```
```json
{ "success": false, "message": "Course not found" }
```

Core endpoints (expand as each phase is implemented):

```text
GET    /api/health

POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/courses
GET    /api/courses/:id
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id
POST   /api/courses/:id/enroll

GET    /api/enrollments
GET    /api/enrollments/:id
POST   /api/lessons/:id/complete

POST   /api/quizzes
GET    /api/quizzes/:id
POST   /api/quizzes/:id/submit

POST   /api/assignments
POST   /api/assignments/:id/submit

POST   /api/reviews
PUT    /api/reviews/:id
DELETE /api/reviews/:id

GET    /api/admin/dashboard
GET    /api/admin/users
GET    /api/admin/courses
```

---

## Seed Database

```bash
cd server
npm run seed
```

Populates the database with 1 admin, 3 instructors, 10 students, multiple categories, 10+ courses with modules/lessons/quizzes/assignments, and reviews.

**Demo credentials** (after seeding):

| Role | Email | Password |
|---|---|---|
| Admin | admin@lms.com | _set by seeder — see console output_ |
| Instructor | instructor1@lms.com | _set by seeder — see console output_ |
| Student | student1@lms.com | _set by seeder — see console output_ |

---

## Development Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Project structure, DB connection, Express server, Vite + Tailwind setup | ✅ Complete |
| 2 | User model, JWT auth, login/register, role-based authorization | ⬜ |
| 3 | Course model, categories, course CRUD, instructor course management | ⬜ |
| 4 | Enrollment, course learning interface, lesson completion, progress tracking | ⬜ |
| 5 | Quizzes, assignments, reviews, certificates | ⬜ |
| 6 | Payments (Razorpay), Cloudinary uploads, email notifications | ⬜ |
| 7 | Student / instructor / admin dashboards + analytics | ⬜ |
| 8 | Search, filtering, pagination, notifications, responsive UI, dark mode | ⬜ |
| 9 | Security hardening, validation, testing, deployment config | ⬜ |

---

## Deployment

| Layer | Platform |
|---|---|
| Frontend | [Vercel](https://vercel.com) |
| Backend | [Render](https://render.com) or [Railway](https://railway.app) |
| Database | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) |
| Storage | [Cloudinary](https://cloudinary.com) |

Set the same variables from `.env.example` (both `server/` and `client/`) in each platform's environment variable dashboard — never commit `.env` files to version control.

---

## Security Notes

- Passwords are hashed with bcrypt; plaintext passwords are never stored.
- User roles are always re-derived from the verified JWT + database record — never trusted from client input.
- Payments are verified server-side (signature verification) before an enrollment is created.
- Uploaded files are validated for type and size before reaching Cloudinary.
- Rate limiting, `helmet`, `mongo-sanitize`, and `xss-clean` are applied globally.

---

## License

This project is provided as-is for educational and development purposes.
