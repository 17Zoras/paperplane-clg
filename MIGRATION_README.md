# PaperPlane syllabus upgrade — apply this package

This ZIP is a **safe-to-review migration package**, not a GitHub push. Extract it in a separate folder first.

The original repository stores the application under `pp-main/` (for example `pp-main/backend/server.js`). The ZIP nests the replacement application under `pp-main/` to match that layout. Copy/merge the ZIP's `pp-main/` directory into your existing repository root, preserving `pp-main/public/` and making a Git branch before replacing `pp-main/backend/` files. The new React app lives in `pp-main/frontend/`; the existing HTML/CSS/JS pages remain on disk for rollback, but the new UI should be run via Vite.

See `pp-main/README.md` for setup and `pp-main/docs/syllabus-mapping.md` for the course-topic mapping. No changes were pushed to GitHub because the connected repository integration returned 403 on both branch creation and file creation.
