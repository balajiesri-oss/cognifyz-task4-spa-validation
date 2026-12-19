# Cognifyz Task 4 - Complex Form Validation & Dynamic DOM Manipulation

"FormFlow": a single-page app (vanilla HTML, CSS and JavaScript, no build step).

## Run
Open `index.html` in a browser, or use the VS Code "Live Server" extension. No npm install needed.

## What it covers
1. **Complex validation** - password strength meter + live 9-rule checklist, unique username, phone and age rules, dependent dropdowns (country -> state), conditional field (college/company), skill tags, form progress bar, error summary
2. **Dynamic DOM** - live profile preview, skill chips, user list with search / filter / sort, delete confirmation modal, toasts, live counter in the navbar
3. **Client-side routing** - hash router (`#/`, `#/register`, `#/users`, `#/users/:id`, `#/about`, 404), route params, page titles, active nav link, animated page transitions

## Files
- `index.html` - app shell
- `css/style.css` - styles and animations
- `js/data.js` - countries, states, roles
- `js/validators.js` - all validation rules (pure functions)
- `js/store.js` - localStorage-backed store (passwords are never stored)
- `js/ui.js` - toast, confirm modal, helpers
- `js/router.js` - hash router
- `js/views.js` - the pages
- `js/app.js` - wiring
