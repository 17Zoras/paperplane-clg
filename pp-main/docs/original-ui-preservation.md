# UI preservation checklist

Reference repository: `https://github.com/17Zoras/paperplane-clg`.

The React port carries over the current design token values, web fonts, thick dark borders, offset shadows, candy-color categories, smiley SVG geometry, and core copy/layout for Home, Browse, Profile, Gig detail, Post Gig, and Dashboard. The original page-like URLs are registered as React Router routes. The login modal keeps the same classes and style; password fields are added because genuine auth cannot be implemented with the previous name/email-only simulated sign-in. The Post Gig form adds a visually consistent optional attachment field for Multer.

Before merging, start both apps and compare desktop/tablet/mobile screenshots to the original. Exact pixel parity must be confirmed in a browser; it is not claimed as verified in this environment.
