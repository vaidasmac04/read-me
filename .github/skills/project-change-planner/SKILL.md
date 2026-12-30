---
name: project-change-planner
description: 'Create a repository-aware implementation plan for requested project changes, and save it in its own timestamped folder.'
argument-hint: 'Describe the project change to plan'
---

# Plan Project Changes

Create a repository-aware implementation plan for requested project changes. Save each plan as a Markdown file in its own timestamped folder, using the same structure for every plan.

## Procedure

1. Inspect the repository state and files directly related to the requested change. Read enough code, configuration, and documentation to ground the plan in the existing architecture. Do not make implementation changes while planning.
2. Identify the requested outcome, affected areas, dependencies, constraints, and compatibility implications. Prefer a small number of ordered, actionable steps. Include focused validation criteria and related documentation updates where relevant.
3. If an unresolved choice materially changes the design or scope, ask the user before finalizing the plan. Otherwise state reasonable assumptions and make a recommendation.
4. Save the plan under `.plans/<kebab-case-title>-<YYYYMMDD-HHmmss>/plan.md`, using the local creation time and a timestamp precise to seconds. Each plan must have its own folder. Create the folder and `plan.md` with the repository's normal editing tools; do not overwrite or move an existing plan to reuse its folder.
5. Use this standard structure and these headings in every plan:

   ```md
   # <Plan title>

   ## Summary
   What problem or need does this plan address?

   ## Goals and non-goals
   - Goals:
   - Non-goals:

   ## Current state and constraints
   Relevant existing behavior, architecture, and limitations.

   ## Proposed approach
   The recommended solution and important design choices.

   ## Implementation steps
   1. **<Step>** — deliverable and dependencies, if any.
   2. **<Step>** — deliverable and dependencies, if any.

   ## Validation and acceptance criteria
   How to verify the change works and what “done” means.

   ## Risks and open questions
   Only include when there are relevant risks or unresolved decisions.
   ```

6. State that implementation work must start from the latest `main` on a new branch. Follow the branch naming convention in `CONTRIBUTING.md` and suggest a plan-specific branch name when possible. Planning itself must not create or switch branches.
7. Keep required sections concise and specific to the request. Do not leave template prompts or empty placeholders in the final plan. Include `## Risks and open questions` only when applicable. Link or name relevant repository paths where useful.
8. Report the saved plan's path and summarize the approach briefly. Do not implement the plan unless the user separately requests implementation.
