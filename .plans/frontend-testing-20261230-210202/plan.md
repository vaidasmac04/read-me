# Frontend Testing Plan

## Summary

Establish an automated test suite for the React and TypeScript frontend so core data handling, utility behavior, and important user interactions can be validated as the project changes.

## Goals and non-goals

- Goals:
  - Add a repeatable local test command integrated with the existing Vite project.
  - Cover high-value utility, data-service, hook, and UI behavior with focused tests.
  - Keep tests deterministic and compatible with the existing build and lint workflow.
- Non-goals:
  - Add end-to-end browser automation or visual snapshot testing in the initial test foundation.
  - Rewrite application logic solely to increase coverage.

## Current state and constraints

The project uses React, TypeScript, and Vite. `package.json` has build and lint scripts but no test script or test dependencies, and no existing test files or test configuration were found. Important testable areas include collection sorting and statistics, date formatting, year review calculations, JSON data-service validation, the `useAsyncData` hook, and archive interactions such as card expansion, trip filtering, and run breakdown tabs.

## Proposed approach

Add Vitest using the Vite configuration, with a DOM environment and React Testing Library for component behavior. Start with pure functions and service contracts, then add a small set of user-facing UI tests for loading/error states and key interactions. Keep test cases focused on observable behavior rather than snapshots.

## Implementation steps

1. **Add the test toolchain** — Add compatible Vitest, jsdom, and React Testing Library dependencies; configure test setup and add `npm test` and watch-mode scripts.
2. **Cover pure logic** — Add focused tests for sorting, date formatting, collection statistics, and year-review helpers, including empty inputs, date boundaries, and duplicate aggregation behavior.
3. **Cover data and async behavior** — Test the public data-service functions for valid data, invalid payloads, and unsuccessful HTTP responses. Test `useAsyncData` for loading, success, failure, and unmount behavior with controlled promises.
4. **Cover key UI interactions** — Add representative React Testing Library tests for collection loading/error/empty states, card expansion, trip country filtering, and run breakdown tabs or keyboard behavior.
5. **Document and validate** — Document how to run tests in `README.md`; run the test suite, lint, and production build. Add CI test execution only if an existing workflow is identified or CI is explicitly included in scope.

## Validation and acceptance criteria

- `npm test` runs the frontend suite in a non-watch mode and exits unsuccessfully when a test fails.
- Tests cover core pure logic, data-service validation/error paths, and selected user-facing interactions without relying on live network access.
- The test suite is deterministic and passes alongside `npm run lint` and `npm run build`.
- Testing instructions in `README.md` match the available scripts.

## Risks and open questions

- Test tooling versions must be compatible with the project's Vite version and current TypeScript configuration.
- CI integration is not assumed because no existing test workflow was established during planning; decide whether to add one when implementation begins.
