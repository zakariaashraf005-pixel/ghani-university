# Ghani University — Integrated Islamic & Modern University Platform

A full-stack institutional web platform for **Ghani University** uniting classical Islamic scholarship (Dars-e-Nizami, Hifz-ul-Quran, Tajweed, Tablighi & Tarbiyah) with modern accredited university degree programs (BS Computer Science, Artificial Intelligence, Software Engineering, Data Science).

## Architecture Overview
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite (`src/`), supporting English, Urdu (`RTL`), and Arabic (`RTL`) with Light/Dark themes.
- **Database & Authentication**: Firebase Authentication (Google Sign-In) & Cloud Firestore (`firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules`) with 15 schema-validated collections and 13 institutional RBAC roles.
- **Backend API & Server**: Express (`server.ts`) serving the production static bundle (or Vite middleware in dev), `/api/health`, `/api/docs` (OpenAPI 3.0), `/api/contact` (rate-limited public inquiry intake), and `/api/assistant` (server-side Gemini AI assistant).

## Key Modules
1. **Dynamic Website CMS & Leadership**: Live hero copy, founder/owner portrait and message, vision/mission, contact details, announcements ticker, programs catalog, digital library, and Tablighi schedule editable in the Admin CMS.
2. **Role-Based Access Control (13 Roles)**: `super_admin`, `admin`, `principal`, `vice_principal`, `admissions_officer`, `exam_controller`, `finance_officer`, `islamic_faculty`, `hifz_teacher`, `modern_faculty`, `student`, `parent`, `librarian`.
3. **Online Admissions**: Authenticated multi-step application with draft/submission workflow, auto-generated tracking ID (`GU-ADM-XXXXXX`), fee challan reference, and officer status transitions (`Draft` -> `Enrolled`).
4. **Hifz-ul-Quran Tracker**: Daily Sabaq, Sabqi, Manzil, Tajweed score, and teacher remarks visible to assigned teachers, students, and linked parents.
5. **Attendance, Coursework & Examinations**: Dars-e-Nizami (Darja Ula–Samina) and BS semester marks/grades kept private until published by Exam Controller/Admin, with printable result cards.
6. **Fees & Scholarships**: Challan tracking, scholarship reductions, and verified payment status updates restricted to Finance Officer/Admin.
7. **Audit Logging & Notifications**: Immutable administrative audit trail and targeted user notifications.

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `GEMINI_API_KEY`: Server-side key for `/api/assistant`. Never expose to client code.
- `PORT`: Listening port (default `3000`).
- `NODE_ENV`: Set to `production` in deployment.

## Local Development & Verification
```bash
npm install
npm run lint
npm run build
npm run dev
```

## Security Rules Validation
Firestore security rules enforce default-deny, field allowlists, server timestamps, linked-parent authorization, and role-gated mutations:
```bash
npx eslint firestore.rules
```

## Production Deployment Checklist
1. **Build**: Run `npm run build` to generate `dist/`.
2. **Start**: Run `NODE_ENV=production npm start` behind a process manager (systemd/PM2/Cloud Run).
3. **Reverse Proxy & HTTPS**: Terminate TLS via Nginx/Caddy or managed Cloud Run HTTPS, forwarding traffic to port `3000` with `X-Forwarded-For` and HSTS enabled.
4. **Health Monitoring**: Poll `GET /api/health` (`200 OK`) for readiness/liveness checks. API documentation is exposed at `GET /api/docs`.
5. **Backups & Rollback**: Schedule automated Firestore managed exports (`gcloud firestore export`) and maintain versioned container/release tags for instant rollback.
6. **Security Review**: Audit `firestore.rules` and configure production Firebase Auth sign-in providers and authorized domains in the Firebase Console before public launch.
