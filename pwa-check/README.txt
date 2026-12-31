GOLDEN PEN LEARNING COMPANION — PWA PATCH

Adds installability as a Progressive Web App.

Extract this ZIP into the project root (the folder containing package.json).
It adds the web manifest, icons and service worker, and updates index.html and src/main.jsx.

Before extraction, back up index.html and src/main.jsx.
After extraction run: npm run build
If the build succeeds, commit and push the changes to GitHub; Netlify should deploy automatically.

The service worker does not cache Netlify functions or API requests.
AI, authentication and server-connected features still require internet access.
