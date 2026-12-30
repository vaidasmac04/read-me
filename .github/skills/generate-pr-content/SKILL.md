---
name: generate-pr-content
description: 'Generate a clear pull request title and description from changes in this repository.'
argument-hint: 'Optional: specify which changes or target audience the PR should cover'
---

# Generate Pull Request Content

Prepare a suggested title and description for a pull request. Do not create, edit, or submit a pull request.

## Procedure

1. Determine the requested scope. If the user names specific changes, use only those. Otherwise summarize all changes intended for the pull request.
2. Inspect `git status`, staged and unstaged diffs, and the contents of relevant untracked files. Do not include ignored files, committed history, or unrelated work. If the intended scope is unclear, ask the user to clarify before summarizing.
3. Identify the problem or goal and the significant implementation changes. Do not invent motivation or behavior.
4. Write a concise, specific title that describes the outcome. Use the repository's documented conventions if present; otherwise do not assume a title format. Keep the title to one line.
5. Write a scannable description using only these sections:

   ```md
   ## Summary
   - Explain the purpose of the change.

   ## Changes
   - List the significant changes.
   ```

   Keep both sections concise and omit unrelated details.
6. Present the title and description in a copy-ready format. Do not create a branch, commit changes, or perform any GitHub actions.
