# Back End Engineering (24CAI0303) — project-to-syllabus map

The section headings and lecture groupings below follow the uploaded Chitkara University course handout (July–December 2026, Semester 5). The handout's page 4 closes the detailed lecture plan with a React/Node/Express/MERN project demonstration; page 10 groups the course into five syllabus topics with stated weights.

## Syllabus topics and stated weightage (course handout, page 10)

| Topic | Lectures | Weightage | PaperPlane implementation / evidence |
|---|---:|---:|---|
| Backend Fundamentals: backend engineering, client-server architecture, Internet, data transfer, HTTP/HTTPS, Node.js architecture, installation/setup, NPM and core modules | 9 | 15% | Express app, HTTP server, `/api/health`, environment-based setup, `/api/lab/runtime` demonstrates `os`, `fs`, `path`, `Buffer`, `EventEmitter`; explain client/server request-response in viva notes. |
| Node.js & Express.js development: HTTP/URL modules, local servers, modules, debugging, Nodemon, package management, routing, middleware, async programming, REST APIs/Postman | 18 | 30% | `backend/src/server.js`, `app.js`, route modules, middleware, error handler, `npm run dev`, Postman collection, REST CRUD, async/await. |
| Database design & backend security: database fundamentals, SQL vs NoSQL, MongoDB CRUD, Mongoose ODM, authentication/authorization, JWT, session management, API security | 15 | 25% | Four Mongoose models; repeatable `npm run seed`; JWT HttpOnly cookie; bcrypt; authorization middleware; owner-only updates; protected application queries; helmet, CORS and rate limits. |
| Advanced backend development: Socket.IO, real-time apps, EJS, Git/GitHub, REST best practices, API docs, pagination/filtering/rate-limiting, Redis caching | 12 | 20% | Authenticated Socket.IO user rooms and gig/application events; `/lab/templating` EJS demo; `/api/docs`; pagination/search/sorting; rate limiter; optional Redis plus memory fallback. |
| AI model integration & deployment: FastAPI/Flask, model serving, Docker, Kubernetes, monitoring, versioning, MLOps | 6 | 10% | Separate `ai-service/` Flask starter with health/version endpoints, Dockerfile and Kubernetes manifest. Its prediction endpoint is explicitly a placeholder until a real trained model is supplied. Dockerfiles and Kubernetes manifests are included. |

## Detailed lecture plan / lab plan checklist

### JavaScript, DOM and browser API (lectures 1–30, pages 3–4)

| Handout topics | Where shown / how to explain |
|---|---|
| Variables `var/let/const`, data types, conversion, arithmetic/assignment/comparison/logical operators, conditionals and loops | The React frontend and Express modules use `const`/`let`, comparisons, boolean checks, array iteration and conditional logic. Describe fundamentals in the project viva. |
| Functions, declarations/expressions, arguments/returns, arrow functions, scope, arrays, array methods and higher-order functions (`forEach`, `map`, `filter`, `reduce`, `sort`) | React components/helpers and list filtering/sorting in `frontend/src/pages/Browse.jsx`; array methods render services, categories, skills, gigs and applications. |
| Objects, properties/methods, nested data, destructuring and JSON | API request/response objects and Mongoose/serialization layers. |
| DOM selection/manipulation, event handling, forms, validation, Local Storage/Session Storage, ES6 | React replaces direct DOM mutation for product UI; controlled input state and event handlers cover the intended interaction. Browser-storage concepts are explained in the handout; the new login does **not** trust localStorage for authentication. |
| Callbacks, Promises, promise chaining, error handling, async/await, Fetch API, REST consumption and JSON | Axios async calls and try/catch/error states across the React pages; Express routes use async handlers and central error middleware. Axios is a handout-listed API integration tool. |
| Mini project / API integration / local storage / form handling | PaperPlane is the integrated marketplace project; safer cookie authentication supersedes storing a fake user object in localStorage. |

### React (lectures 31–48, pages 3–4)

| Handout topics | Where shown |
|---|---|
| React, SPA, Vite, project structure, JSX | `frontend/package.json`, `vite.config.js`, `src/main.jsx`, `App.jsx`. |
| Reusable functional components, props and parent-to-child communication | `Smiley`, `FreelancerCard`, `GigCard`, `Shell`, page components. |
| `useState`, events, forms and controlled components | Auth, browse filters, profile/gig state and post-gig form. |
| Conditional rendering, lists and keys | Home services, freelancer/gig cards, dashboard and API loading/error/empty states. |
| `useEffect`, side effects, API calls and dependency arrays | `Home.jsx`, `Browse.jsx`, `Profile.jsx`, `Gig.jsx`, `Dashboard.jsx`, `AuthContext.jsx`. |
| React Router, routes, route parameters and shared layout | `App.jsx` retains the original page-like paths and query-string IDs, with `Shell` as the shared layout. |
| Context API / `useContext` global state | `AuthContext.jsx`. |
| Axios, API integration, loading/error states | `src/api/client.js` and page components. |
| Tailwind CSS basics / responsive layout / authentication UI / React project | Tailwind is configured as a learning dependency, while the existing CSS remains the active visual system to honor the no-redesign constraint. Auth uses the existing modal/card styles. |

### Node.js, Express, MongoDB and MERN (lectures 49–60, pages 4–5)

| Handout topics | Where shown |
|---|---|
| Node runtime/V8, Event Loop, call stack, callback queue, non-blocking I/O | Async Express/Mongoose routes and Node runtime lab endpoint; discuss runtime concepts in the viva. |
| CommonJS/ES modules, filesystem/path/events, buffers/streams/EventEmitter | Backend modules use CommonJS, `fs`, `path`, `Buffer`, `EventEmitter`; uploads use filesystem operations. |
| HTTP server, request/response, routing, NPM/package.json, Nodemon, environment variables | Server, route modules, package scripts and `.env.example`. |
| Express routing/middleware, body parsing, REST APIs, CRUD and Postman | `backend/src/app.js`, routers and `docs/postman_collection.json`. |
| Input validation, centralized errors, JWT, bcrypt and protected routes | `routes/auth.js`, `middleware/auth.js`, `middleware/errors.js`; gig/application ownership checks. |
| Multer | `middleware/upload.js`; optional brief attachment on post-gig form; metadata is saved on the gig. |
| MongoDB/Atlas, CRUD, MongoDB Compass, Mongoose schemas/models/validation/populate | Mongoose models, API query/populate usage and seed script; connect Compass to configured database URI. |
| React-to-Express connection, CORS, login/logout, JWT, protected routes and final MERN project | Axios client, cookie auth, Express API and shared route guard behavior in page actions. |

## Explicit limits (do not claim features that are not implemented)

- The sample profile card's “verified” flag and rating/job counts are seed/demo data, not the result of a real identity verification or payment system.
- Profile “Save” and “Message” actions preserve the original prototype behavior (feedback toast); no persistent shortlist or direct-message database is claimed.
- No real payments are taken.
- The Flask model endpoint is a deployment scaffold, not a trained AI model. Integrate a real model artifact before describing it as a working prediction system.
- Redis is optional; the server has an in-memory cache fallback when no Redis URL is configured.

