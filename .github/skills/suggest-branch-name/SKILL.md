---
name: suggest-branch-name
description: 'Suggest a branch name for project work using this repository’s conventions.'
argument-hint: 'Describe the changes or work for the branch'
---

# Suggest a Project Branch Name

Recommend a concise branch name that follows this repository's documented convention.

## Procedure

1. Read `CONTRIBUTING.md` and follow its branch format and allowed type prefixes.
2. Determine the branch type and a short description from the user's requested work. If the user refers to changes already made, inspect the relevant Git diff and status to identify only changes in scope; do not include unrelated work.
3. Use lowercase kebab-case after the type prefix.
4. Return one recommended branch name, with a brief reason only if useful. Provide alternatives only when requested.
5. Do not create, rename, switch, or delete branches.