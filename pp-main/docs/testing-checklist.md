# PaperPlane — manual smoke / security test checklist

## Setup
- [ ] Configure backend `.env` with a MongoDB URI and a random JWT secret (at least 32 characters).
- [ ] `cd backend && npm install && npm run seed && npm run dev`.
- [ ] `cd frontend && npm install && npm run dev`.
- [ ] Check `GET http://localhost:3000/api/health` and open `http://localhost:5173`.

## UI regression
- [ ] Compare Home, Browse, Profile, Gig detail, Post Gig, and Dashboard with the original screenshots at desktop/tablet/mobile widths.
- [ ] Check existing brand colors, thick borders/shadows, fonts, smiley shapes, hero cards, navigation and footer.
- [ ] Search/filter/sort freelancers and open one profile.
- [ ] Open seeded gigs and confirm creator/title/category/budget/description.
- [ ] Register/login modal stays styled like the current modal; verify errors remain visible and usable on small screens.

## Authentication & authorization
- [ ] Register creator; verify `/api/auth/me` returns its user without a password hash.
- [ ] Register freelancer; verify FreelancerProfile is created.
- [ ] Login with wrong password returns 401; never receives token/password hash in JSON.
- [ ] POST `/api/gigs` without a session returns 401; with freelancer role returns 403.
- [ ] POST `/api/applications` without a session returns 401; with creator role returns 403.
- [ ] Creator A cannot PATCH/DELETE Creator B's gig or change applications on Creator B's gigs.
- [ ] Freelancer A only sees their own applications; creators only see applications for gigs they own.
- [ ] Duplicate application is rejected; applicants cannot apply to their own gig.
- [ ] Logout invalidates the browser cookie and protected API calls require login again.

## Database & Multer
- [ ] Run `npm run seed` twice; counts should not grow for demo seed profiles/gigs.
- [ ] Create a gig; restart backend and verify it remains in MongoDB.
- [ ] Upload valid PDF/image up to 5 MB; metadata persists and authenticated download route works.
- [ ] Try `.exe`, an invalid MIME/extension combination, or a file over 5 MB; request is rejected.
- [ ] Verify uploads are not exposed from a public static directory and the uploaded filename is randomized.

## Syllabus modules
- [ ] Open `/api/docs` for OpenAPI/Swagger-style documentation.
- [ ] Open `/lab/templating` for EJS demonstration.
- [ ] Sign in and request `/api/lab/runtime` for Node core modules.
- [ ] With Redis off, verify API works using in-memory fallback; with Redis configured, check logs for Redis connection.
- [ ] Authenticated Socket.IO connection joins its own user room; test gig/application events.
- [ ] Build frontend with `npm run build` and run Docker Compose on a host with internet/registry access.
- [ ] Build Flask service and replace its placeholder predictor with a real model before claiming ML inference.
