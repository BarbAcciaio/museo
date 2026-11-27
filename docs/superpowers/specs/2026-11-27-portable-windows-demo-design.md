# Portable Windows demo

Date: 2026-11-27

Status: approved by the user's implementation request on 2026-11-27; implementation in progress

Development branch: `codex/linux-easy`

Inspected source commit: `43597c23b747fa2ba09fd83f5cf2b5b58fba347e`

## Intent and agreed requirements

Provide the museum project as a demonstration that a person without technical knowledge can start by double-clicking an executable. The demo must preserve the implemented application, including administration and image changes during a session. It runs on a parallel branch, evolves independently, and receives development changes only when explicitly requested.

The user confirmed Windows as the destination in the project status, allowed internet access and remotely downloaded resources, and selected a portable launcher that opens the existing default browser. Offline operation is not required.

| ID | Required outcome |
|---|---|
| DEM-01 | Demo implementation lives on a separate branch derived from the current development branch. |
| DEM-02 | Starting, using and stopping the demo require no terminal commands, configuration editing or development knowledge. |
| DEM-03 | The delivered entry point is one executable; double-clicking it starts the local application and opens the default browser. |
| DEM-04 | No additional software installation is required. Necessary server runtimes and libraries are bundled. |
| DEM-05 | All implemented, supported application features at the selected baseline retain their behavior. |
| DEM-06 | Data and image changes work throughout a running session. Every new session starts from the packaged database and media baseline. |
| DEM-07 | Subsequent development advances are recorded as **To be ported**. No automatic update of the demo branch or distributed executable is permitted. |

## Scope and non-goals

The package includes the compiled React frontend, existing PHP backend, local HTTP server, MySQL database runtime, matching database dump and media, native launcher, and required redistributable libraries and notices. The browser and Windows are existing host capabilities.

It does not require Docker, WSL, Node.js, npm, PHP, Composer, MySQL services, a separately installed .NET/Java runtime, or a Visual C++ redistributable installer on the recipient's machine. Build tools may be required on the maintainer's machine; this restriction applies to running the delivered demo.

The feature does not add password recovery, SMTP delivery, previously removed public routes, missing editorial materials, hosting, synchronization, auto-update, or data export between demo sessions. Existing documented gaps remain gaps. A static site, mocked API or SQLite replacement would not meet the required behavioral parity.

## Approaches considered

1. **Portable launcher with the default browser — selected by the user.** Bundle the application servers and database, run them as ordinary processes, and open the existing browser. This preserves the website experience and keeps distribution smaller. Browser availability and compatibility must be tested.
2. **Desktop application with a bundled browser — not selected.** Provides a controlled browser and browser profile, at the cost of a larger package and additional browser maintenance.
3. **Docker launcher — excluded by the requirements.** The current development environment uses Docker, but requiring recipients to install a container runtime violates DEM-04.

The design preserves PHP and MySQL rather than changing the persistence engine. Bundled Apache is the proposed HTTP server because the current package depends on Apache rewrite and private-directory rules. These native runtime choices require a feasibility check; the current Linux containers do not establish Windows compatibility.

## Delivery and host contract

Proposed target, chosen by the author for the initial implementation: Windows 11 x64, a standard user account, a current Edge or Chrome installation, internet access for existing remote assets, and writable per-user temporary storage. Other operating systems, ARM and Windows 10 are outside the initial acceptance matrix unless the user expands the target.

Deliver `MuseoDemo.exe` as a self-extracting portable application. The recipient does not need to unpack an archive, run an installer, choose a directory, set environment variables, or approve elevation. Extraction of bundled files into per-user application storage is automatic runtime preparation, not installation of a system service. The downloaded executable remains reusable.

The launcher and all child runtimes must work with application-local DLLs or static linking as applicable. Do not solve a missing dependency by prompting for a runtime installer. Pin the executable dependencies, record their licenses, and verify redistribution permissions before shipping. Windows trust/signing and downloaded-file behavior must be exercised in the acceptance environment; do not instruct users to disable security protections. If host policy blocks execution, report that limitation rather than claim zero-setup acceptance.

Use `%LOCALAPPDATA%/MuseoDemo/` or a similarly scoped per-user location for extracted resources, session directories and diagnostics. Support spaces and non-ASCII characters in paths. No writes to the source repository, original media, development database, system configuration, registry startup entries or Windows services are needed.

The release manifest records demo version, source and demo commit IDs, database schema version, dump/media checksums, runtime versions, and artifact checksum. Size, working disk space and startup timings are measured and documented for the tested build; they are not currently verified facts.

## Launcher behavior

### Startup

1. Acquire a per-user lock. If the demo is already running, bring its launcher forward and offer to reopen its browser page. A second double-click must never reset the active session.
2. Show an ordinary window with preparation progress, using Italian as the proposed launcher language. Extract and validate the immutable package into the per-user location. Missing or corrupt files cause a readable error before serving the application.
3. Allocate a new session directory and select available loopback-only HTTP and database ports. Port conflicts are resolved automatically; do not stop unrelated software or request firewall configuration.
4. Initialize a new private database directory and import the packaged SQL dump. Copy the baseline media into session storage. Generate runtime configuration, a database credential and PHP session/upload paths belonging exclusively to this session.
5. Start MySQL and Apache/PHP as child processes without installing services. Wait for database readiness, successful import, HTTP/API health, and baseline media availability. Opening the browser before these checks pass is forbidden.
6. Open `http://127.0.0.1:<port>/` in the default browser and show the running launcher window. Provide **Open website**, **Open administration**, and **Stop demo** controls. Display the local-only demo login credentials so the recipient does not need a developer to obtain them. Keep normal application login and authorization.

Startup must have a bounded timeout. Errors show a short explanation, Retry and Close, with an optional diagnostic-file action. Failed startup releases its own child processes and lock; retry creates a fresh session rather than serving a half-imported database.

### Running and stopping

The launcher window defines the session lifetime. Closing a browser tab does not stop or reset the demo; the launcher can reopen the site. Closing the launcher or choosing Stop warns that session changes will be discarded, then stops its HTTP/PHP processes and database and releases the lock. It must not close the user's browser or terminate unrelated database/web-server processes.

Use Windows process ownership controls, such as a Job Object, so launcher termination also terminates owned child processes. After a crash or reboot, the next launch discards abandoned session data and initializes a new session from the immutable baseline. Clean only validated application-owned paths; never blindly delete an arbitrary configured directory.

Old browser tabs may remain open after shutdown. A new launch opens a fresh page; old tabs cannot restore an authenticated PHP session. Store PHP sessions inside the disposable session directory and reject stale session IDs. Prefer not to reuse an old session's HTTP port when alternatives are available; port reuse must still be safe because authentication state is reset.

## Database and media baseline

The baseline is a consistent SQL dump plus the complete set of referenced original/processed media files and their manifest, captured at a recorded development revision. Stop baseline writes during capture or use a snapshot procedure that guarantees database/media consistency. Validate all referenced files, relationships, settings, collection ordering, translations and existing schema migrations before packaging.

Capture from the maintained local project dataset, not production hosting. Exclude transient login attempts, active sessions, temporary uploads, test fixtures, private host configuration and real infrastructure credentials. Package only a dedicated demo administrator with documented local demo credentials; do not distribute development users' password hashes. Record deliberate sanitization in the baseline manifest.

The packaged baseline is never edited by the running demo. All SQL writes, uploads, generated image variants, media removals, PHP sessions and upload temporary files belong to the disposable session. Browser refresh, navigation, logout/login and opening another tab while the launcher remains running must preserve that session's database/media changes.

Every new launcher session starts from the baseline even after a successful previous shutdown. No runtime download or re-import from the original website is needed to reconstruct the baseline. Media already held locally remain bundled; existing remote resources such as Google Fonts can continue loading from the internet.

Language and cookie choices held in the user's existing browser may persist between launches. The user required resettable internal data/images, not erasure of unrelated browser state. This is an author-selected boundary; do not clear the user's browser profile. Administrative authentication must reset regardless of persistent browser cookies.

## Application parity and integration points

Keep the public routes, responsive presentation, IT/EN/DE translations and fallbacks, event search/details, gallery/lightbox, CMS sections, contacts/settings, authentication, role/CSRF protections, and administration workflows of the selected baseline. Include image upload, validation/processing, approval, metadata editing, preview, reuse, references and deletion restrictions; collections, backgrounds, ordering, drafts/publication and archive behavior must remain real database operations.

Do not reactivate historical public routes excluded in `PROJECT_STATUS.md`. Do not replace existing limitations with simulated success. SMTP is already deferred and real email delivery is not a demo acceptance claim; external social/partner links continue to use the recipient's internet connection.

Likely integration points, to be confirmed by the implementation plan:

- `scripts/package-aruba.mjs`: reuse or factor application assembly without changing the existing Aruba output contract.
- `backend/src/Config.php` and SEO generation: the current configured `SITE_URL` accepts HTTPS only. Support the demo's exact loopback HTTP origin and selected port in an explicit demo mode, preserving production validation. Canonical/hreflang/sitemap must refer to the demo origin rather than `museo.test` or production.
- `backend/src/Auth/Session.php`: retain HttpOnly/SameSite, CSRF and normal login; use disposable session storage and correct HTTP cookie behavior.
- `backend/src/Media/` and runtime configuration: point all writable media and temporary storage to the session copy. Include GD with current JPEG/PNG/WebP capabilities, EXIF, fileinfo, PDO MySQL and all other extensions actually used by the baseline.
- Apache package rules: retain API dispatch, SPA/server metadata routing, redirects, correct 404/503 responses, and denial of private configuration/dump files. Bind both servers to `127.0.0.1`, never a LAN interface.
- New demo launcher, packaging, manifest and baseline-export tooling: proposed home `demo/` and `scripts/`; final language and file structure are left to the builder. The launcher must itself satisfy the no-extra-runtime contract.

Runtime origin, credentials and ports must be propagated coherently to every component. Keep same-origin browser/API access and keep database credentials, dump, diagnostics and private backend configuration outside public serving paths.

## Branching and development porting policy

Create a long-lived `codex/windows-demo` branch from the recorded development revision when demo implementation is explicitly authorized. The branch contains the application baseline plus demo-specific integration and packaging. This specification task does not itself create or populate that branch. Development continues on `codex/linux-easy`.

Proposed tracking source: `docs/demo/PORTING.md` on the development branch, linked from `PROJECT_STATUS.md`. Establish the policy in `AGENTS.md` as part of implementation so future contributors see it. Every development advance after the recorded demo baseline, including bug fixes, features, content changes, dependencies, schema and packaging changes, must receive an entry with the exact initial status **To be ported**. A coherent change may group several commits, but every development commit must be accounted for by an entry or an explicit tracking-only reference. Documentation-only changes also get classified; do not silently omit them.

Each entry records an ID, source commit(s), date, summary, affected areas, dependencies/schema or media implications, status, request authorizing any port, demo commit and validation evidence. The initial baseline snapshot is recorded separately; changes already included in it are not pending ports. Until the demo branch exists, future advances remain pending classification against the eventual selected baseline; do not claim that a live porting ledger already exists.

On an explicit request to update the demo:

1. Record which pending entries the request covers and identify dependent changes. If scope would materially expand, agree on it before applying extra changes.
2. Port selected commits or implement equivalent patches on the demo branch, preserving launcher/reset behavior. No automatic merge, cherry-pick, rebuild or self-update is allowed merely because development advanced.
3. Apply required schema changes to a freshly generated baseline and package corresponding media. Test parity and clean-start/reset behavior on the updated demo artifact.
4. Mark entries **Ported** only after demo commit and successful verification are recorded. Failures remain **To be ported** with a blocking note. If the user explicitly excludes an entry, record **Excluded** with the decision; never silently remove it.

A development-side audit compares commits after the recorded baseline against ledger coverage and reports missing entries. Local tooling should make this repeatable without relying on currently deferred CI. Prevent reporting a development delivery complete until its entries exist; tooling must never update the demo branch itself. The precise audit command and tracking-only commit handling are left to the builder, who must demonstrate detection of an omitted change.

## Acceptance criteria

Acceptance is against the actual distributed executable, not only the development containers or mocked browser tests.

| Check | Required evidence |
|---|---|
| Clean host | On Windows 11 x64 under a standard account, without developer tools or separately installed application runtimes, double-click opens a functioning demo. No installer, elevation, terminal, firewall edits or configuration steps. Record browser, OS and runtime versions. |
| Startup and lifecycle | Progress is visible; browser opens only after readiness. Website/admin buttons work. Second launch preserves active edits. Browser close/reopen preserves edits. Stop/window close releases owned processes and ports. |
| Public application | Verify all supported routes, direct reload/deep links, navigation, events/search/details, gallery/lightbox, responsive layouts, IT/EN/DE, metadata/hreflang/sitemap and expected 404 behavior. No demo-induced broken bundled images or console errors. |
| Administration | Real login/logout, anonymous denial, CSRF rejection; create/edit/publish/archive events and editorial content; update settings, collections/backgrounds, ordering and translations; verify public results in the same session. |
| Images | Upload valid images, including JPEG orientation and supported formats; reject invalid uploads; edit title/category/alt IT/EN/DE, approve, preview, assign, remove assignments and enforce in-use deletion restrictions. Reload preserves session edits and files. |
| Reset | Create a record, edit existing text/metadata, change assignments, upload a file and delete an unreferenced image. Stop/relaunch: database and media match the baseline manifest, uploaded file is absent, deleted baseline image is restored, old login is invalid. Repeat after forced launcher termination. |
| Isolation | Development DB/media remain unchanged; no LAN listeners or installed services. An unrelated web/database process survives startup/stop. Dump/config/private routes are inaccessible over HTTP. |
| Failure cases | Exercise occupied ports, interrupted import, corrupt/missing baseline asset, insufficient writable storage and non-ASCII paths. Show actionable errors, leave no usable partial session, recover on retry where the cause is removed. |
| Remote resources | With internet available, existing remote resources still load. Their failure does not corrupt session data; full offline functionality is not required. |
| Porting | A sample later development change is **To be ported**, an omitted entry is detected, the demo revision stays unchanged without request, and an explicitly requested port records its demo revision and verification. |

Run the existing backend, frontend and packaging checks appropriate to any changed application code. Add focused launcher/package integration checks for lifecycle and reset. Reuse current tests as evidence where relevant, but historical passes are not proof that the native Windows package works.

## Feasibility gates, remaining decisions and approval

Before building the full launcher, the implementation plan must establish a runnable, redistributable native PHP 8.5-compatible/Apache/MySQL combination with required extensions under an ordinary Windows account. Validate app-local dependencies, dynamic ports, routing, media processing, database initialization/import and shutdown. A failure here must lead to a revised design, not an unannounced dependency installation, database substitution or loss of features.

The builder may select launcher language, exact native binary versions compatible with the baseline, process supervision details, bounded timeouts, build environment and packaging/compression mechanism. Record choices and measurements in implementation documentation. SQL/media baseline artifacts and runtime binaries belong in release artifacts rather than being committed as mutable session state; track their manifests/checksums and repeatable generation instructions.

Author-selected proposals for review: Windows 11 x64 as the first supported target, a self-extracting single executable, Italian launcher text, database/media reset on every new session, and browser language/consent preferences allowed to persist. None of these is represented as an additional user decision already made.

Current evidence is repository inspection only. No native demo runtime, executable, clean-host test, database export or reset proof has been produced. After approval of this specification, write an implementation plan; implementation and creation of the demo branch follow that separate phase.

Independent builder check completed on 2026-11-27: no important unanswered planning questions identified. This is a document review, not runtime validation or user approval.
