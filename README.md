# Daystar DRAIP Platform

Daystar University DRAIP (Digital Research and Innovation Asset Platform) is a full-stack web application for registering, reviewing, and reporting institutional research and innovation assets.

The platform combines an Express/Mongoose REST API with a React/Vite interface and MongoDB storage. It supports role-based navigation, JWT authentication, password reset tokens, asset submission and maintenance, CSV import/export, review workflows, and leadership reporting.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [User Roles](#user-roles)
- [Research Asset Workflow](#research-asset-workflow)
- [API Reference](#api-reference)
- [CSV Import and Export](#csv-import-and-export)
- [Frontend Routes](#frontend-routes)
- [Development Commands](#development-commands)
- [Security and Operational Notes](#security-and-operational-notes)
- [Troubleshooting](#troubleshooting)

## Features

- User registration and login with password hashing and JWT bearer authentication.
- Password reset flow with expiring reset tokens.
- Researcher and lecturer asset submissions.
- Asset metadata for research substance, application potential, SDG alignment, and intellectual-property or publication potential.
- Search and filtering by title, school, discipline, keywords, status, and SDG/theme.
- Asset editing and deletion from the asset register.
- CSV bulk import and CSV export.
- Reviewer and administrator review queue.
- Green, Amber, and Red AI readiness ratings.
- Leadership dashboard with status, SDG/theme, and readiness summaries.
- Light and dark interface themes.
- Role-aware dashboard cards and navigation.
- Basic API and authentication rate limiting.
- MongoDB query-key sanitization and Helmet security headers.

## Technology Stack

### Frontend

- React 19
- React Router DOM 7
- Axios
- Vite 8
- Oxlint
- Plain CSS and inline component styles

### Backend

- Node.js
- Express 5
- Mongoose 9
- MongoDB Atlas or local MongoDB
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt via `bcryptjs`
- Multer for CSV uploads
- `csv-express` and `csv-parser`
- Helmet and `express-rate-limit`
- CORS
- dotenv

## Architecture

```text
Browser
  |
  | HTTP/JSON or multipart CSV
  v
React/Vite frontend (http://localhost:5173)
  |
  | REST API
  v
Express backend (http://localhost:5000)
  |
  | Mongoose
  v
MongoDB
```

The frontend stores the JWT and basic user profile in `localStorage`. Protected API requests send the JWT in the `Authorization: Bearer <token>` header.

The backend:

1. Loads environment variables and applies security middleware.
2. Sanitizes request body and query keys beginning with `$`.
3. Applies general and authentication-specific rate limits.
4. Authenticates asset routes with JWT middleware.
5. Executes CRUD, filtering, review, import, and export operations with Mongoose.
6. Connects to MongoDB before starting the HTTP listener.

## Project Structure

```text
DRAIP/
|-- backend/
|   |-- controllers/
|   |   |-- authController.js
|   |   `-- assetController.js
|   |-- middleware/
|   |   `-- authMiddleware.js
|   |-- models/
|   |   |-- User.js
|   |   `-- ResearchAsset.js
|   |-- routes/
|   |   |-- authRoutes.js
|   |   `-- assetRoutes.js
|   |-- services/
|   |   `-- emailService.js
|   |-- server.js
|   `-- package.json
`-- frontend/
    |-- public/
    |-- src/
    |   |-- components/
    |   |-- context/
    |   |-- pages/
    |   |-- App.jsx
    |   |-- main.jsx
    |   `-- index.css
    |-- index.html
    `-- package.json
```

The backend package contains ad hoc MongoDB connection test scripts for development diagnostics. They are not part of the normal application startup.

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas or a local MongoDB instance
- A modern browser

## Local Setup

### 1. Clone and enter the repository

```powershell
git clone <repository-url>
cd DRAIP
```

### 2. Configure and install the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and provide your real MongoDB and JWT values.

### 3. Install the frontend

Open a second terminal:

```powershell
cd frontend
npm install
```

### 4. Start MongoDB

Use MongoDB Atlas or start a local MongoDB service. Set `MONGO_URI` to the correct connection string.

## Environment Variables

Create `backend/.env` using this template:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
JWT_SECRET=<replace-with-a-long-random-secret>

# Optional SMTP configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<smtp-username>
SMTP_PASS=<smtp-password>
SMTP_FROM=<sender-address>
```

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | Express port. Defaults to `5000`. |
| `NODE_ENV` | No | Set to `production` outside development. It disables reset tokens in API responses and the dev-only reset behavior. |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWT bearer tokens. Use a long random value. |
| `SMTP_HOST` | No | SMTP host used by the email service. Defaults to Gmail SMTP. |
| `SMTP_PORT` | No | SMTP port. Defaults to `587`. |
| `SMTP_USER` | No | SMTP account username. |
| `SMTP_PASS` | No | SMTP account password or app password. |
| `SMTP_FROM` | No | Sender address. Falls back to `SMTP_USER`. |

Do not commit `.env` or real credentials. The repository `.gitignore` already excludes `.env` files.

## Running the Application

Start the backend:

```powershell
cd backend
node server.js
```

The backend health endpoint should be available at `http://localhost:5000/api/health`.

Start the frontend in a separate terminal:

```powershell
cd frontend
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

The frontend currently uses `http://localhost:5000/api/...` directly. Update the API constants in `frontend/src/pages/` if the backend host or port changes.

## User Roles

| Role | Access |
|---|---|
| `researcher` | Dashboard, submit assets, asset register, and own submissions |
| `lecturer` | Same navigation and submission capabilities as a researcher |
| `reviewer` | Dashboard, submissions, review queue, and leadership reporting |
| `admin` | Dashboard, submissions, review queue, leadership reporting, and privileged readiness ratings |

Self-registration in the auth controller permits only `researcher` and `lecturer`. The `reviewer` and `admin` roles must be assigned separately in the database or through a future administrative workflow.

## Research Asset Workflow

1. A user creates an account and signs in.
2. The user submits an asset with identification, research, application, and SDG/theme metadata.
3. The asset is saved with status `draft` and assigned to the authenticated owner.
4. Users may update, filter, search, or delete assets from the asset register.
5. Reviewers and administrators can move assets through:
   - `draft`
   - `submitted`
   - `under_review`
   - `completed`
   - `archived`
6. Reviewers and administrators can assign:
   - `Green`
   - `Amber`
   - `Red`
7. Leadership users can view aggregate status, SDG/theme, and readiness metrics and export CSV data.

## API Reference

All asset routes require `Authorization: Bearer <jwt>`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns backend health and server timestamp |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Registers a researcher or lecturer |
| `POST` | `/api/auth/login` | Logs in and returns a JWT |
| `POST` | `/api/auth/forgot-password` | Creates a one-hour password reset token |
| `POST` | `/api/auth/reset-password` | Resets a password using an unexpired token |

Authentication response format:

```json
{
  "status": "success",
  "data": {}
}
```

### Assets

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/assets` | Lists assets, optionally filtered by `status`, `school`, or `sdgTheme` |
| `GET` | `/api/assets/:id` | Gets one asset |
| `POST` | `/api/assets` | Creates an asset owned by the authenticated user |
| `PUT` | `/api/assets/:id` | Updates an asset |
| `DELETE` | `/api/assets/:id` | Deletes an asset |
| `POST` | `/api/assets/import` | Imports a CSV file from field `file` |
| `PATCH` | `/api/assets/:id/rating` | Sets the AI readiness rating; reviewer/admin only |
| `GET` | `/api/assets/export/csv` | Downloads matching assets as CSV |

List, create, update, delete, and export endpoints return the general `status`/`data` shape. Failed responses include `status: "error"` and a human-readable `message`.

Example asset query:

```text
GET /api/assets?status=submitted&school=School%20of%20Science&sdgTheme=Quality%20Education
```

## CSV Import and Export

CSV import is available from the Asset Register page.

Required headers:

```csv
title,school,discipline,assetType
```

Optional columns may include fields supported by the `ResearchAsset` model, such as `researchQuestion`, `methodology`, `findings`, `sdgTheme`, `keywords`, `status`, and the application-potential fields.

Example:

```csv
title,school,discipline,assetType,sdgTheme,status
Smart Irrigation Sensor,School of Science,Computer Science,Prototype,Climate Action,submitted
Community Health Dataset,School of Nursing,Public Health,Dataset,Good Health and Well-being,draft
```

The importer:

- Accepts a multipart file upload named `file`.
- Reads simple comma-separated UTF-8 text.
- Requires `title`, `school`, `discipline`, and `assetType`.
- Skips rows with missing required values.
- Returns counts and row-level errors.
- Assigns the uploaded assets to the authenticated user.

CSV export downloads `draip-assets-export.csv` and includes title, type, school, discipline, SDG/theme, status, AI rating, keywords, and creation date.

## Frontend Routes

| Route | Page | Authentication |
|---|---|---|
| `/login` | Login | Public |
| `/signup` | Registration | Public |
| `/forgot-password` | Password reset request and reset | Public |
| `/` | Role-aware dashboard | Protected |
| `/submit` | Submit research asset | Protected |
| `/register` | Asset register, edit, delete, import | Protected |
| `/my-assets` | User submissions | Protected |
| `/review` | Reviewer queue | Protected |
| `/leadership` | Leadership KPIs and CSV export | Protected |

Frontend route protection checks for a token in `localStorage`, but API authorization remains enforced by the backend.

## Development Commands

### Frontend

```powershell
cd frontend
npm run dev       # Start Vite development server
npm run build     # Create production build
npm run preview   # Preview the production build
npm run lint      # Run Oxlint
```

### Backend

```powershell
cd backend
npm install
node server.js
```

The backend package currently has no `start`, `dev`, or test script. `node server.js` is the application entry point.

There is no configured automated test suite yet. Add focused tests for authentication, authorization, CRUD behavior, CSV parsing, and role restrictions before relying on the system for production data.

## Security and Operational Notes

- Replace any previously shared or committed MongoDB password and JWT secret before deployment.
- Store MongoDB credentials, JWT secrets, and SMTP credentials only in environment variables or a deployment secret manager.
- Use a cryptographically strong random JWT secret in production.
- Configure CORS to an explicit allowed frontend origin in deployed environments.
- Add and verify server-side role checks at every privileged route.
- Add request validation beyond the current Mongoose validation.
- Replace the development reset-token response and console logging before production.
- The password reset email service exists but password reset endpoints do not currently call it.
- The frontend stores its JWT in `localStorage`; for stronger browser security, consider an HTTP-only secure cookie in a future update.
- The CSV importer uses a simple comma splitter and does not correctly handle commas inside quoted fields. Use `csv-parser` or a robust RFC 4180 parser for production imports.
- The backend has general rate limiting at 100 requests per 15 minutes and stricter authentication limiting at 20 attempts per 15 minutes.
- Never expose `.env`, database dumps, uploaded data, or reset tokens in logs or source control.

## Troubleshooting

### Backend exits during MongoDB connection

- Confirm `MONGO_URI` is present in `backend/.env`.
- Check username, password, database name, network access, and IP allowlisting.
- For Atlas, verify DNS/network access and TLS settings.
- The server retries five times before exiting.

### Frontend cannot reach the API

- Confirm the backend is running at port `5000`.
- Confirm the health endpoint responds.
- Confirm frontend API constants use the same host and port.
- Check CORS and browser network errors.

### Login or protected routes return 401

- Check that login returned a token.
- Confirm `localStorage` contains `token`.
- Confirm the same `JWT_SECRET` was used to sign and verify the token.
- Sign in again after changing `JWT_SECRET`.

### Password reset token is unavailable

- Password reset tokens are returned only in non-production responses.
- Set `NODE_ENV=development` locally or integrate the email service for production delivery.
- Tokens expire after one hour.

### CSV import fails

- Ensure headers include `title`, `school`, `discipline`, and `assetType`.
- Save the file as UTF-8 CSV.
- Avoid rows with missing required fields.
- Check that `assetType` is one of:
  `Thesis`, `Dataset`, `Paper`, `Prototype`, `Algorithm`, or `Innovation`.
