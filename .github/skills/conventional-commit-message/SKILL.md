---
name: conventional-commit-message
description: 'Suggest concise Conventional Commit messages from code changes. Use when asked to suggest, write, or improve a conventional commit message.'
argument-hint: 'Optional: describe which changes the message should cover'
---

# Conventional Commit Message Suggestions

Suggest a Conventional Commit message that accurately summarizes the requested changes without creating a commit.

## Procedure

1. Determine the requested scope. If the user names specific files or changes, use that scope. Otherwise, summarize **all uncommitted changes** in the repository: staged changes, unstaged changes, and untracked files.
2. Inspect `git status` and the complete diffs for staged and unstaged tracked files. Also inspect the contents of untracked files; they are not included in ordinary Git diffs. Do not include ignored files or committed history.
3. Identify the primary change across the full requested scope and choose the most fitting type:
   - `feat`: adds user-facing functionality
   - `fix`: corrects a bug
   - `docs`: documentation-only changes
   - `style`: formatting-only changes without behavior changes
   - `refactor`: code restructuring without behavior changes
   - `perf`: improves performance
   - `test`: adds or changes tests
   - `build`, `ci`, or `chore`: build, automation, or maintenance changes
4. Use the format `type(scope): imperative summary` when a useful scope is clear, or `type: imperative summary` otherwise. Add `!` after the type or scope for a breaking change.
5. Keep the summary concise, in imperative mood, and specific to the actual changes. When the scope spans several areas, summarize their shared purpose rather than focusing only on one file or change. Do not claim behavior or intent that the changes do not support.
6. Add a body only when it clarifies important context not conveyed by the summary. Add a `BREAKING CHANGE:` footer when appropriate.
7. Present the best suggestion first. If the changes have genuinely different plausible focuses, include at most two alternatives with a short explanation.

## Output

Return exactly one line in the format `type: message` or `type(scope): message`. Do not use a code fence, add an explanation, or include a body or footer.

Do not run `git commit` or modify files unless the user separately requests it.
