# Local Rust API Plan

## Summary

Replace the frontend's direct use of hand-maintained JSON files during local development with a Rust API backed by SQLite, while preserving the existing static GitHub Pages deployment.

## Goals and non-goals

- Goals:
  - Serve jobs, runs, trips, and hikes from a local Rust API during development.
  - Make SQLite the maintained source of truth and provide a way to import the current data.
  - Keep production builds static and independent of a running API.
- Non-goals:
  - Deploying or hosting a production API.
  - Adding UI-based create, update, or delete features in the initial version.

## Current state and constraints

The project is a React, TypeScript, and Vite frontend. Data services under `src/data/` fetch and validate `jobs.json`, `runs.json`, `trips.json`, and `hikes.json` from `public/`. The project deploys as a static site to GitHub Pages, which cannot reach an API running only on a developer's computer. No Rust backend currently exists.

## Proposed approach

Add a local Rust service using Axum, Serde, and SQLx with SQLite. Import the existing collection data into a migrated SQLite schema, then expose read-only endpoints for the four collections. In development, have Vite proxy frontend API requests to the local service. For static production builds, export the database data to generated JSON assets before building; do not maintain those generated files by hand.

## Implementation steps

1. **Define the schema and importer** — Add the Rust backend foundation and SQLite migrations for jobs and roles, runs, trips and city stays, and hikes. Build an importer for the existing JSON data and validate imported records.
2. **Implement collection endpoints** — Add `GET /api/jobs`, `/api/runs`, `/api/trips`, and `/api/hikes`, preserving the data shapes consumed by the frontend. Bind the service to `127.0.0.1`.
3. **Connect local frontend development** — Configure a Vite `/api` proxy and update the services in `src/data/` to call the API in development while retaining response validation and explicit error behavior. Add a convenient command to start both services.
4. **Preserve static production builds** — Add a Rust export command to generate production JSON assets from SQLite and ensure the production build and GitHub Pages deployment run the export before building.
5. **Document setup and workflows** — Update `README.md` with Rust prerequisites, database initialization and import, local startup, and production build/deployment steps.

## Validation and acceptance criteria

- The importer loads all current jobs, runs, trips, and hikes while preserving their values and relationships.
- Each API endpoint returns data matching the frontend's existing expected shape, and invalid or unavailable data produces an explicit error.
- The frontend works in local development through the Rust API and Vite proxy.
- A production build succeeds without a running API and includes data generated from SQLite.
- Rust tests cover importer/schema behavior and API responses; frontend lint and build checks pass.

## Risks and open questions

- GitHub Pages cannot serve the local API, so static JSON must remain as generated production output unless the hosting model changes.
- Confirm whether SQLite should be the sole editable source of truth before implementation; this plan assumes it is, with the current JSON used only for the initial import and generated production assets.
