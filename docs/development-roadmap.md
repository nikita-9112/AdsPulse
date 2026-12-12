# AdsPulse --- Development Roadmap

**Version:** 1.0\
**Approach:** Build a working, testable MVP first; integrate live Google
Ads data after the foundation is reliable.

## Working rules

-   Complete and verify the current phase before moving to the next.
-   Commit small, meaningful changes to Git.
-   Never commit `.env`, secrets, OAuth tokens, or real customer data.
-   Keep demo data visibly labelled.
-   Write tests alongside business logic.
-   Update this roadmap and the README when scope or decisions change.
-   Do not claim a feature is complete until its acceptance criteria
    pass.

## Phase 0 --- Product definition and planning

**Goal:** Agree on exactly what AdsPulse will and will not do.

### Tasks

-   [ ] Confirm MVP scope and out-of-scope features.
-   [ ] Confirm demo mode comes before live API integration.
-   [ ] Confirm primary user journey.
-   [ ] Review requirements, architecture, database, and API documents.
-   [ ] Create GitHub repository and project board.
-   [ ] Record open questions and architecture decisions.

**Done when:** scope is agreed, docs are committed, and the first
milestone is clear.

## Phase 1 --- Repository and development environment

**Goal:** Create a clean, reproducible codebase.

### Tasks

-   [ ] Create repository and root README.
-   [ ] Create `client/`, `server/`, and `docs/`.
-   [ ] Configure TypeScript in both applications.
-   [ ] Configure linting and formatting.
-   [ ] Add `.gitignore` and `.env.example`.
-   [ ] Add root scripts for development and tests.
-   [ ] Verify frontend and backend start locally.

**Done when:** a fresh clone can install dependencies and start both
services using documented steps.

## Phase 2 --- Frontend foundation and design system

**Goal:** Establish consistent navigation and reusable UI.

### Tasks

-   [ ] Configure React, Vite, Tailwind, and React Router.
-   [ ] Create app shell, sidebar/header, and responsive layout.
-   [ ] Define typography, spacing, colors, buttons, inputs, cards, and
    tables.
-   [ ] Create reusable loading, empty, error, and toast components.
-   [ ] Add route-level not-found and unauthorized states.

**Done when:** all planned routes render a consistent responsive shell.

## Phase 3 --- Backend foundation

**Goal:** Establish a maintainable API server.

### Tasks

-   [ ] Configure Express and TypeScript.
-   [ ] Add environment validation.
-   [ ] Add centralized error handling.
-   [ ] Add request IDs and structured logging.
-   [ ] Add `/health`.
-   [ ] Configure CORS for known frontend origins.
-   [ ] Add request validation and security middleware.

**Done when:** health check works and invalid requests produce safe,
consistent errors.

## Phase 4 --- Database and migrations

**Goal:** Persist users, accounts, campaigns, metrics, and sync history
safely.

### Tasks

-   [ ] Configure PostgreSQL.
-   [ ] Configure Prisma.
-   [ ] Implement models from `database-schema.md`.
-   [ ] Add unique constraints, indexes, and foreign keys.
-   [ ] Create and run first migration.
-   [ ] Add seed script for clearly labelled demo data.
-   [ ] Verify repeatable seeding and migration instructions.

**Done when:** schema migrates from a clean database and demo records
can be queried.

## Phase 5 --- Application authentication and authorization

**Goal:** Protect user data and private endpoints.

### Tasks

-   [ ] Choose and document session/JWT approach.
-   [ ] Implement registration/login if local auth is in scope.
-   [ ] Hash passwords securely if used.
-   [ ] Implement logout and current-user endpoint.
-   [ ] Protect private routes.
-   [ ] Add account ownership middleware/service checks.
-   [ ] Test unauthenticated and cross-user access attempts.

**Done when:** private data cannot be accessed by another user or an
unauthenticated request.

## Phase 6 --- Demo provider and campaign APIs

**Goal:** Build the full user experience without waiting for Google Ads
access.

### Tasks

-   [ ] Define provider interface.
-   [ ] Implement deterministic demo provider.
-   [ ] Implement account and campaign list endpoints.
-   [ ] Implement campaign detail and metrics endpoints.
-   [ ] Add pagination, sorting, filters, and validation.
-   [ ] Mark every response with source metadata.
-   [ ] Add API integration tests.

**Done when:** UI can consume demo data through the same backend
contract intended for live data.

## Phase 7 --- Analytics engine

**Goal:** Make calculations accurate and reusable.

### Tasks

-   [ ] Implement CTR.
-   [ ] Implement average CPC.
-   [ ] Implement conversion rate.
-   [ ] Implement CPA.
-   [ ] Implement ROAS.
-   [ ] Handle zero denominators and missing values.
-   [ ] Handle micros and currency metadata.
-   [ ] Add unit tests for normal, boundary, and invalid cases.

**Done when:** formulas and edge cases pass automated tests.

## Phase 8 --- Dashboard and campaign UI

**Goal:** Let users understand performance quickly.

### Tasks

-   [ ] Build account selector and date-range filter.
-   [ ] Build KPI cards.
-   [ ] Build time-series charts.
-   [ ] Build campaign table with search/filter/sort/pagination.
-   [ ] Build campaign detail view.
-   [ ] Add loading, empty, stale, and error states.
-   [ ] Verify responsive behavior and accessibility basics.

**Done when:** a user can explore demo campaign performance end-to-end.

## Phase 9 --- Rule-based insights

**Goal:** Provide useful observations users can understand and verify.

### Tasks

-   [ ] Define a small set of safe rules.
-   [ ] Define minimum-data requirements and thresholds.
-   [ ] Store rule version and evidence.
-   [ ] Explain why each insight was generated.
-   [ ] Add tests for trigger and non-trigger cases.
-   [ ] Ensure insights never modify campaigns.

**Done when:** each insight has reproducible evidence and no automatic
live action exists.

## Phase 10 --- CSV reporting

**Goal:** Make analysis portable.

### Tasks

-   [ ] Define report request schema.
-   [ ] Generate account-level CSV.
-   [ ] Generate campaign-level CSV.
-   [ ] Include date range, currency, source, and generated time.
-   [ ] Enforce report ownership and safe downloads.
-   [ ] Test output values against analytics results.

**Done when:** authorized users can download a CSV that matches the UI.

## Phase 11 --- Google Ads API preparation

**Goal:** Prepare the external integration responsibly.

### Tasks

-   [ ] Review current official Google Ads API documentation.
-   [ ] Create/configure Google Cloud project as required.
-   [ ] Configure OAuth consent and client credentials.
-   [ ] Understand developer-token application and access levels.
-   [ ] Identify required OAuth scopes.
-   [ ] Review test-account limitations and API quotas.
-   [ ] Store secrets only in local secret configuration/secret manager.
-   [ ] Keep demo mode available if access is delayed.

**Done when:** credentials and access prerequisites are understood and
safely configured; do not treat this as proof that live API access is
approved.

## Phase 12 --- Google Ads OAuth and provider integration

**Goal:** Connect an authorized account and retrieve real data.

### Tasks

-   [ ] Implement OAuth start and callback routes.
-   [ ] Validate state and handle callback errors.
-   [ ] Exchange code server-side.
-   [ ] Encrypt and store refresh token.
-   [ ] Implement secure token refresh.
-   [ ] Implement accessible-account discovery.
-   [ ] Implement GAQL queries for required campaign fields.
-   [ ] Normalize provider responses.
-   [ ] Convert micros correctly and preserve currency/timezone.
-   [ ] Handle permissions, quotas, retries, and API errors.
-   [ ] Test with the access level and accounts actually available.

**Done when:** an authorized account can be synchronized in a verified
environment and the UI labels its source accurately.

## Phase 13 --- Synchronization reliability

**Goal:** Make data refresh observable and repeatable.

### Tasks

-   [ ] Implement manual sync orchestration.
-   [ ] Persist sync logs and statuses.
-   [ ] Use idempotent upserts.
-   [ ] Prevent conflicting concurrent syncs where practical.
-   [ ] Add bounded exponential backoff for transient errors.
-   [ ] Add stale-data indicators.
-   [ ] Add safe retry and recovery behavior.

**Done when:** failed and successful syncs are visible, diagnosable, and
safe to retry.

## Phase 14 --- Security and privacy review

**Goal:** Reduce risks before deployment.

### Tasks

-   [ ] Review authentication and authorization.
-   [ ] Verify OAuth state and redirect URI handling.
-   [ ] Verify encryption and secret storage.
-   [ ] Verify no tokens appear in logs or frontend bundles.
-   [ ] Review CORS, rate limits, input validation, and output encoding.
-   [ ] Review data retention, disconnect, and deletion behavior.
-   [ ] Run dependency and basic security checks.

**Done when:** documented security checklist passes and known
limitations are recorded.

## Phase 15 --- Testing and quality gate

**Goal:** Confirm core workflows work reliably.

### Tasks

-   [ ] Unit tests for analytics and insight rules.
-   [ ] Integration tests for auth, ownership, and APIs.
-   [ ] Frontend component tests.
-   [ ] End-to-end test for sign-in → dashboard → campaign → report.
-   [ ] Test empty data, invalid dates, zero values, provider errors,
    and expired authorization.
-   [ ] Test responsive layouts and keyboard navigation.
-   [ ] Fix critical/high-priority defects.

**Done when:** critical user journeys pass and no known critical
security defect remains.

## Phase 16 --- Deployment and operations

**Goal:** Publish a secure, maintainable demo/MVP.

### Tasks

-   [ ] Deploy frontend.
-   [ ] Deploy backend.
-   [ ] Provision managed PostgreSQL.
-   [ ] Configure production environment variables and secrets.
-   [ ] Configure exact OAuth redirect URIs.
-   [ ] Run production migrations.
-   [ ] Configure logs and health monitoring.
-   [ ] Verify CORS, HTTPS, and production smoke tests.
-   [ ] Document rollback and recovery basics.

**Done when:** production deployment passes smoke tests without exposing
secrets.

## Phase 17 --- Documentation and portfolio release

**Goal:** Make the project understandable to reviewers and maintainers.

### Tasks

-   [ ] Complete README with problem, solution, features, stack, setup,
    screenshots, and limitations.
-   [ ] Add architecture diagram.
-   [ ] Document environment variables without real values.
-   [ ] Document API endpoints and database model.
-   [ ] Add screenshots or a short demo video.
-   [ ] Add test instructions.
-   [ ] Clearly disclose demo mode vs verified live API integration.
-   [ ] Publish a concise project write-up and update portfolio/resume.

**Done when:** another developer can understand the product, run it,
test it, and distinguish implemented features from planned ones.

## Suggested milestone order

  -----------------------------------------------------------------------
  Milestone               Included phases         Result
  ----------------------- ----------------------- -----------------------
  M0 --- Foundation       0--4                    Repository, app shell,
                                                  backend, database

  M1 --- Working MVP      5--10                   Auth, demo data,
                                                  dashboard, analytics,
                                                  insights, CSV

  M2 --- Live integration 11--13                  Google Ads
                                                  authorization,
                                                  provider, sync

  M3 --- Release quality  14--17                  Security, tests,
                                                  deployment, portfolio
                                                  docs
  -----------------------------------------------------------------------

## Progress tracker

Update each phase to `Not started`, `In progress`, `Blocked`, or `Done`.
Record blockers and evidence (PR, test result, deployed URL) rather than
marking a phase done based only on code being written.

## Definition of project success

AdsPulse is successful when a reviewer can: 1. Understand the
advertising analytics problem and the product's boundaries. 2. Run the
application using documented steps. 3. Explore clearly labelled demo
data. 4. Inspect accurate KPI calculations and explainable insights. 5.
See secure authorization boundaries and tested APIs. 6. Verify Google
Ads integration only if actual API access and end-to-end tests have been
completed. 7. Review deployment, tests, architecture, and limitations.
