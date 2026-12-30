---
name: generate-pr-content
description: 'Generate a clear pull request title and description from changes in this repository.'
argument-hint: 'Optional: specify which changes or target audience the PR should cover'
---

# Generate Pull Request Content

Prepare a suggested title and description for a pull request. Do not create, edit, or submit a pull request.

## Procedure

1. Determine the requested scope. If the user names specific changes, use only those. Otherwise summarize all changes on the current branch relative to `main`.
2. Inspect the current branch and compare its full committed change set against `main` using `git log main..HEAD` and `git diff main...HEAD`. Also inspect `git status`, staged and unstaged diffs, and relevant untracked files; include working-tree changes only when they are intended for the pull request. Do not include ignored files, changes already in `main`, or unrelated work. If `main` or a merge base is unavailable, state that limitation and ask before assuming a different base.
3. If the user narrows the requested scope, use only that scope. Otherwise include all intended branch changes, not just the latest commit or currently modified files.
4. Identify the problem or goal and the significant implementation changes. Do not invent motivation or behavior.
5. Write a concise, specific title that describes the outcome. Use the repository's documented conventions if present; otherwise do not assume a title format. Keep the title to one line.
6. Write a scannable description using only these sections:

   ```md
   ## Summary
   - Explain the purpose of the change.

   ## Changes
   - List the significant changes.
   ```

   Keep both sections concise and omit unrelated details.
7. Present the title on its own line, followed by a fenced Markdown block containing only the PR description with `## Summary` and `## Changes`. The contents of the block must be ready to paste verbatim into the PR description. Do not put labels, explanations, or the title inside the block. Do not create a branch, commit changes, or perform any GitHub actions.
