# AGENTS.md

## Run and verify

- There is no package manifest, build step, lint config, or automated test suite; do not invent `npm` workflows.
- From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/public/`. Serve the root, not `public/`: pages load assets through `../src/...`.
- PowerShell standalone JavaScript syntax check:
  ```powershell
  Get-ChildItem src\js\*.js | ForEach-Object { node --check $_.FullName }
  ```
  This misses inline scripts and cross-file global collisions. Smoke-test each affected page through the local server and inspect the browser console.
- Browser submissions can mutate the configured Supabase project. Use a test project/data for end-to-end checks; do not run schema changes, truncation, or RLS changes against a live project without explicit approval.

## Actual frontend wiring

- `public/index.html` is the entrypoint. The HTML files are separate pages, not components in a framework. Each loads `variables.css`, then `components.css`, then all shared JavaScript files, followed by its own inline classic script.
- All JavaScript shares one global scope. A repeated top-level `const`/`let` is a page-breaking syntax error; later function declarations can override earlier ones. Check both shared scripts and inline page code when changing a function—editing `src/js/` alone may not change the executed behavior.
- `utils.js` and `navigation.js` define many of the same helpers, with `navigation.js` loaded last. Page scripts also redefine functions such as `studentLogin`, `hashPassword`, task handlers, and reward handlers. Consolidate deliberately rather than adding another override.
- `tasks.js` currently defines global `RIDDLES` on every page; `riddle.html` also declares it. Reuse or namespace existing globals instead of redeclaring them.
- CSS selectors are duplicated across `variables.css` and `components.css`; the latter wins because it loads second. Current pages use these two files, not the deleted `src/css/style.css` mentioned in older guides.

## Supabase and documentation traps

- The implementation uses `ll_session` in `localStorage`, client-side password hashes, and direct table writes. Despite comments/guides, it does not currently implement the described Supabase Auth + RPC architecture.
- `sql/schema.sql` is not compatible with that browser flow as written: `profiles` references `auth.users`, has no `password_hash` column, and RLS policies depend on `auth.uid()`, while signup creates no Supabase Auth user. Reconcile code and schema before auth/database work; do not assume the live database matches either one.
- `sql/schema.sql` is the only SQL file present. Several guides reference missing SQL scripts and instruct disabling RLS or clearing data; do not treat those instructions as safe or executable truth.
- There is no environment substitution. `src/js/supabase-client.js` contains the tracked public Supabase configuration; `.gitignore` incorrectly lists `public/js/supabase-client.js`. The publishable/anon key is not a server secret, but never put a service-role key in this frontend.
- GitHub Pages deployment is not wired: there is no workflow or root `index.html`. The documented root deployment needs an explicit publish/copy step before it will serve `public/index.html` as the site entrypoint.
