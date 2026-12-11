## Group Management Portal (Student + Admin)

This repository now includes a full-stack implementation of a **Group Management Portal** aligned to your SRS:

- **Backend:** Express + MySQL (`group-portal-backend`)
- **Frontend:** React (Vite, JSX) (`group-portal-frontend`)

## Implemented Modules

### Student-facing
- Group directory with tier + vacancy info
- Tier and vacancy filters
- Join request submission

### Admin-facing
- Dashboard cards (total groups, active groups, pending requests)
- Group status controls (Active/Frozen/Empty)
- Recent audit log view

## Backend API Highlights

- `GET /api/health`
- `GET /api/groups`
- `POST /api/join-requests`
- `PATCH /api/join-requests/:requestId`
- `GET /api/admin/dashboard`
- `PATCH /api/admin/groups/:groupId/status`

## Quick Start

### 1) Setup Database

```bash
mysql -u root -p < group-portal-backend/schema.sql
```

### 2) Start Backend

```bash
cd group-portal-backend
cp .env.example .env
npm install
npm run dev
```

### 3) Start Frontend

```bash
cd group-portal-frontend
npm install
npm run dev
```

Frontend defaults to `http://localhost:4000/api` for backend calls.
Override with:

```bash
VITE_API_URL=http://localhost:4000/api
```

## Notes

- This portal is intentionally **API-driven** and **data-decoupled**.
- Activity point calculation is not implemented here (as per scope).
- Schema includes core entities required for phase-1 workflows.
