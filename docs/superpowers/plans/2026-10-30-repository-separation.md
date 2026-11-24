# Repository Separation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Separate React and PHP/MySQL into clear frontend/backend modules while preserving local development and producing a distinct Aruba FTP artifact.

**Architecture:** Move the existing React application and its Node tooling into `frontend/`, keep PHP and Composer in `backend/`, and move local Docker assets into `devops/`. A root Node script assembles the static frontend and protected PHP runtime into an ignored release directory; the API remains same-origin under `/api/v1`.

**Tech Stack:** React 19, Vite 8, Node/npm, PHP 8.5, Composer, PHPUnit 12, Apache, MySQL 8.4, Docker Compose for local development only.

**Spec:** `docs/superpowers/specs/2026-10-30-repository-separation-design.md`

## Global Constraints

- The user selected `frontend/` and `backend/` in one Git repository; do not create separate repos or an `apps/*` workspace.
- Aruba target is Linux Easy; publication is by FTP/FTPS and the server does not run Node or Docker.
- Local development uses Docker Compose with PHP 8.5/Apache and MySQL 8.4; MySQL has no published host port.
- Frontend dependencies remain in `frontend/package-lock.json`; backend dependencies remain in `backend/composer.lock`.
- Keep React and PHP source trees separate; the release artifact may combine their runtime output.
- Do not deploy to or overwrite the live WordPress root.
- Preserve existing user documents and content; don't regenerate, delete, or flatten unrelated historical files.
- Record actual checks and remaining gaps in `PROJECT_STATUS.md` during each task.

## Review Focus

- Frontend relative paths after moving configs and public assets — Task 1 must run Vite build and unit tests from `frontend/`.
- Browser test server starts from the new frontend directory and still serves all routes — Task 1 must run the existing e2e suite or record a reproduced environment blocker.
- Docker build context and bind mounts still target root-level `backend/` after relocating Compose/Docker files — Task 2 must run Compose config/build and backend PHPUnit.
- Release excludes Docker, tests, dependency caches, config secrets and local uploads — Task 3 must assert these absences in a temporary release output.
- API rewrite and PHP autoload paths work in the assembled artifact — Task 3 must request `/api/v1/health` from the assembled local web service.

---

### Task 1: Move React and Node tooling into `frontend/`

**Files:**
- Move: `src/` → `frontend/src/`
- Move: `public/` → `frontend/public/`
- Move: `e2e/` → `frontend/e2e/`
- Move: `index.html` → `frontend/index.html`
- Move: `package.json`, `package-lock.json`, `vite.config.js`, `playwright.config.js`, `eslint.config.js` → `frontend/`
- Modify: frontend configs only where paths assume repository root
- Modify: root `README.md` and `implementation_plan.md` command/path references
- Test: existing unit and browser tests under `frontend/`

**Interfaces:**
- Produces: frontend commands run with `npm --prefix frontend run <script>` and dependencies resolve only from `frontend/node_modules`.
- Browser test configuration uses `frontend/e2e/` and starts Vite with working directory `frontend/`.

- [x] **Step 1: Record a pre-move frontend baseline** by running build/unit/lint/e2e from root. Build passed with existing large-chunk warnings; unit command could not start because root dependencies lacked Vitest; lint failed during concurrent e2e artifact creation; e2e produced no results after >60 seconds and was interrupted.
- [x] **Step 2: Move frontend source, assets, e2e tests, index entry and npm/config files** into `frontend/` without rewriting source; leave root docs and `backend/` in place.
- [x] **Step 3: Update only path-dependent configuration**: Vite found no `frontend/index.html` at first, so it was moved from root; the existing relative config paths then resolved from `frontend/` without code changes.
- [x] **Step 4: Update developer commands in README and the implementation plan** to use `npm --prefix frontend ...`; the Linux Easy plan now uses `frontend/src`, `frontend/e2e`, and the planned `devops/` paths.
- [x] **Step 5: Verify frontend build, unit tests, lint, and browser tests**. Build passed (with >500 kB chunk warning); source unit suite passed 7 tests / 2 files; default unit command also collected Playwright specs and failed as pre-existing configuration issue; lint now scans only frontend and reports 16 existing errors; Playwright did not finish and was interrupted after >60 seconds. Exact results are in `PROJECT_STATUS.md`.

### Task 2: Isolate local PHP/MySQL tooling under `devops/`

**Files:**
- Move: `compose.yaml` → `devops/compose.yaml`
- Move: `docker/php/` → `devops/docker/php/`
- Modify: `devops/compose.yaml`, `devops/docker/php/Dockerfile`, `.dockerignore`, `.gitignore`, root `README.md`
- Test: Compose configuration/build and `backend/tests/`

**Interfaces:**
- Local compose command: `docker compose -f devops/compose.yaml ...` from repository root.
- Compose services continue mounting root `backend/`; MySQL stays private to the Compose network and no container configuration enters release output.

- [x] **Step 1: Move Compose and Docker build files** into `devops/`, preserving the existing PHP 8.5 web and Composer/PHPUnit test targets.
- [x] **Step 2: Correct Compose paths relative to the new file** so build context resolves to repository root, Dockerfile to `devops/docker/php/Dockerfile`, and mount to `../backend`. Set project `museo` so the existing local MySQL volume is retained.
- [x] **Step 3: Update ignore rules**. Existing basename patterns ignore `node_modules` and `dist` at nested paths; added `release/` and explicit Docker local config exclusion from build context. PHPUnit cache, backend vendor, local config and uploads remain ignored.
- [x] **Step 4: Document local commands** for frontend dependencies, Compose up, PHPUnit and local-only Docker.
- [x] **Step 5: Verify Compose config and web/test image builds**, then PHPUnit (5/5, 12 assertions), existing migration idempotence and API health through the relocated Compose file.

### Task 3: Build and verify the isolated Aruba package

**Files:**
- Create: `scripts/package-aruba.mjs`
- Create: `scripts/package-aruba.test.mjs`
- Modify: `backend/public/.htaccess`, `backend/public/api.php`, `backend/public/index.php` as required by the release layout
- Modify: root `.gitignore`, `README.md`, `PROJECT_STATUS.md`, `implementation_plan.md`
- Output: ignored `release/aruba/`

**Interfaces:**
- `node scripts/package-aruba.mjs [--out <directory>]` assembles an FTP-ready tree from the existing frontend build and backend runtime without requiring Node on Aruba.
- `GET /api/v1/health` remains the same-origin health endpoint; PHP code and generated Composer autoload stay behind the release web root's deny rule or an equivalent private layout.

- [x] **Step 1: Add packaging tests** asserting the output contains `index.html`, assets, rewrite rules and PHP API, while excluding Docker, tests, lockfiles, local config, uploads and `node_modules`; tests reject unsafe paths and non-empty targets.
- [x] **Step 2: Run the packaging tests and observe expected failures** before adding the script; RED was the missing `package-aruba.mjs` entrypoint.
- [x] **Step 3: Implement the release assembler** to copy built frontend files and minimal PHP runtime into protected `_private/`, preserve `/api/v1`, and validate paths and output contents.
- [x] **Step 4: Generate `release/aruba/ftp/`** and inspect its tree and Apache rules. The output is git-ignored; no live site files were touched.
- [x] **Step 5: Serve the generated release with local Apache:** `/` 200, `/museo` 200, `/api/v1/health` 200; PHP source/config under `/_private/` return 403; package tests confirm development dependencies/tooling/secrets are excluded.
- [x] **Step 6: Update documentation and `PROJECT_STATUS.md`** with the new layout, commands, evidence and remaining Aruba staging checks.

## Completion Criteria

- Frontend code, assets, tests and Node dependencies are under `frontend/`; PHP/Composer/MySQL remain under `backend/`; local containers are under `devops/`.
- All previously passing frontend/backend checks still pass from the new paths.
- An isolated release artifact serves the SPA routes and same-origin PHP API while excluding development tooling and secrets.
- No live Aruba or WordPress files were changed.
