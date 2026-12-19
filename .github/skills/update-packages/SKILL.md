---
name: update-packages
description: 'Check for outdated npm packages, report available updates, and update only after the user confirms.'
argument-hint: 'Optional: specify packages or whether to include major-version updates'
---

# Update npm Packages

Check and update this project's npm dependencies only after the user has reviewed the available updates and confirmed what to update.

## Procedure

1. Inspect `package.json`, the npm lockfile, and `git status`. Determine whether the request covers all dependencies or named packages. Do not disturb unrelated working-tree changes. If `package.json` or `package-lock.json` already has user changes, explain the conflict and ask before touching either file.
2. Check updates without changing files by running `npm outdated --json`. An exit code of 1 is expected when updates are available; report actual command or registry errors rather than treating them as a successful check. If the project does not use npm, stop and ask before using a different package manager.
3. Present available updates in a concise list with installed (`current`), highest version allowed by the manifest (`wanted`), and newest published (`latest`) versions. Separate updates that fit existing version ranges from those requiring manifest changes or major-version upgrades. State that a newer `latest` does not by itself mean the package is unsafe or needs upgrading. If no updates are reported, say so and stop.
4. Ask the user to confirm the exact update scope before making changes. Do not install, update, edit manifests, or modify the lockfile before confirmation. If the user confirms only compatible updates, run `npm update` (or target the explicitly approved packages). If they approve major upgrades, use explicit package names and versions from the reviewed list, preserving whether each dependency is a production or development dependency. Do not use blanket `@latest` upgrades.
5. After updating, inspect the package and lockfile diffs. Run the project's relevant validation scripts, such as `npm run build` and `npm run lint`, when available. Report the packages changed and the validation results, including any failures. Do not claim successful validation if a command failed.
6. Do not run `npm audit fix`, change unrelated dependencies, or commit changes unless separately requested.
