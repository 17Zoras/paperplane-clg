# PaperPlane — syllabus-aligned MERN upgrade

This is a **migration package for the existing `17Zoras/paperplane-clg` repository**. It is intended to be merged into a copy/working branch of the repository; it does not redesign PaperPlane. The existing neo-brutalist pop-card design, candy palette, smiley family, names, navigation, page roles, and marketplace journey are retained in the React port.

> **Important:** the connected GitHub integration denied branch/file writes, and this environment could not clone GitHub directly. Therefore no commit was pushed to your live `main` branch. This ZIP contains the implementation files for you to review and place into a working branch. Back up your repo before replacing files.

## What's changed

- **React + Vite** frontend with JSX, reusable components, props, `useState`, `useEffect`, controlled forms, React Router, Context API, Axios, loading/error states, and existing `css/style.css` design tokens/classes.
- **Express REST API** organized into routers, Mongoose models, auth middleware, validation, centralized error handling, rate limiting, CORS, Swagger/OpenAPI docs, and a Postman collection.
- **MongoDB + Mongoose** replaces runtime JSON-file reads/writes. Includes User, FreelancerProfile, Gig, and Application models, CRUD endpoints, references/populate, seed data migration, filtering, sorting, and pagination.
- **Authentication and authorization**: bcrypt password hashing, JWT in an HttpOnly cookie, protected endpoints, role checks, ownership checks, and `/api/auth/me`.
- **Multer** secure gig-brief uploads (PDF/PNG/JPEG/WebP, 5 MB cap, generated filenames, uploaded metadata in MongoDB, guarded download route).
- **Additional syllabus demos**: Socket.IO real-time connection, EJS server-side templating, Redis caching, Git/GitHub workflow documentation, API documentation, and a separate Flask model-serving/MLOps scaffold with Docker and Kubernetes deployment files.

## Run locally

Requirements: Node.js 20+ and MongoDB (local) or MongoDB Atlas. Redis is optional.

1. Open `backend/` and copy `.env.example` to `.env`. Set `MONGO_URI` and `JWT_SECRET` (use a long random value), and make sure `CORS_ORIGIN=http://localhost:5173`.
2. Run `npm install` in `backend/`.
3. Seed the sample listings: `npm run seed`.
4. Start API: `npm run dev` (default `http://localhost:3000`).
5. In a second terminal, open `frontend/`, run `npm install`, copy `.env.example` to `.env`, then run `npm run dev` (default `http://localhost:5173`).

For a production single-origin setup, build the frontend with `npm run build` and serve `frontend/dist` through your platform/reverse proxy. This package runs the dev servers separately to make React/Vite learning clear. For cookie auth in production, configure HTTPS and set `COOKIE_SECURE=true`.

## Existing pages preserved

React Router keeps the existing page-style URLs: `/`, `/browse.html`, `/profile.html?id=...`, `/gig.html?id=...`, `/post-gig.html`, and `/dashboard.html`. CSS is ported without changing its visual rules. The existing UI actions still make sense: browse/search/sort profiles, view profile details, browse gigs, post a gig, apply, and view the creator/freelancer dashboard. A password field is necessarily added to login/sign-up to enable real authentication; the existing modal styling is reused. The post-gig form adds an optional attachment field for the Multer syllabus requirement.

## Security notes

- Never commit `.env`, database credentials, JWT secrets, or uploaded files.
- Sample freelancers and gigs are seeded as public demo records. Sample creator listings do not belong to a registered account, so they are not editable by a user.
- JWTs are stored in an HttpOnly cookie rather than localStorage; frontend identity state comes from `/api/auth/me`, not from a user-editable localStorage object.
- Cookie authentication should use the configured secure-cookie setting when deployed over HTTPS. CORS and rate limiting are configured in Express.
- Multer checks the extension and MIME type allowlists, enforces a limit, assigns randomized names, and does not serve the upload directory publicly. 

## Smart Match (in development)

Smart Match is a planned AI feature that helps creators find the right freelancer. A creator describes what they need, and the system suggests the top matches with short reasons.

**Status: in development. Not available in the app yet.**

Planned design:

- A Flask AI service (the starter is in `ai-service/`)
- Express sends the request and freelancer profile data to the service
- Hard rules, such as budget, are applied in code before ranking
- An AI model ranks the remaining freelancers
- Only the data needed for matching is shared; no emails or passwords

Current state: `ai-service/` contains a starter skeleton (health check and placeholder endpoint). No trained model or AI API is connected, and it returns no real predictions yet.

## Syllabus map

See `docs/syllabus-mapping.md` for a lecture/topic-by-topic mapping and clearly marked demonstration modules.

## Useful endpoints

- `GET /api/health` — health check
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/freelancers`, `GET /api/freelancers/:id`, `PATCH /api/freelancers/me`
- `GET /api/gigs`, `GET /api/gigs/:id`, `POST /api/gigs`, `PATCH /api/gigs/:id`, `DELETE /api/gigs/:id`
- `GET /api/applications`, `POST /api/applications`, `PATCH /api/applications/:id/status`
- `GET /api/uploads/:filename` — authenticated and access-controlled
- `GET /api/docs` — Swagger UI
- `GET /lab/templating` — small EJS server-side templating demo
- `GET /api/lab/runtime` — Node core module demo data

## Verify before deployment

Run the smoke test steps in `docs/testing-checklist.md`; compare all screen sizes against the original site. The React component markup is a migration port using the original design system; always compare in browser because this environment cannot install dependencies or execute a full Vite build without registry access.
