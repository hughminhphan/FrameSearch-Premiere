# Conventions

## JavaScript (Panel — client/)
- ES6+ (runs in embedded Chromium, modern JS OK)
- No framework — vanilla JS, DOM manipulation
- camelCase for variables and functions
- Async/await for server communication

## ExtendScript (host/)
- ES3 only — no let/const, no arrow functions, no template literals
- var for all declarations
- String concatenation with +
- Must use app.project.importFiles() and related Premiere DOM

## CSS
- Dark theme matching Premiere Pro panels
- CSS custom properties for theme colors
- No preprocessor needed

## Naming
- Files: lowercase with hyphens (except CSInterface.js, host.jsx)
- Extension ID: com.framesearch.premiere
