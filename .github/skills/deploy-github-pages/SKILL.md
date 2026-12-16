---
name: deploy-github-pages
description: 'Deploy this project to GitHub Pages. Use when asked to publish, deploy, or release a new version of the site.'
argument-hint: 'Optional: specify which changes or version to deploy'
---

# Deploy to GitHub Pages

Publish this Vite site using its configured GitHub Pages deployment script.

## Procedure

1. Inspect `package.json`, the current Git branch, configured remotes, and `git status`. This project deploys the built `dist` directory with `npm run deploy`; its `predeploy` script runs `npm run build`, and `gh-pages` publishes to the `gh-pages` branch.
2. Check for staged, unstaged, and untracked changes. Since the build uses the current working tree, deploying can publish uncommitted changes. If any exist, explain this and ask whether to deploy them or wait for a clean tree. Do not stash, discard, commit, or deploy them without the user's direction.
3. Confirm that the intended source branch and GitHub remote are correct. Do not change branches, remotes, Pages settings, or deployment scripts as part of a routine deployment.
4. Run `npm run lint` and report any failure. Do not proceed to publish if lint fails unless the user explicitly directs otherwise.
5. Before publishing, tell the user that `npm run deploy` builds the current working tree and pushes the generated site to the `gh-pages` branch, then ask for confirmation. Do not run it until confirmed.
6. After confirmation, run `npm run deploy`. This invokes the production build and publishes `dist`. Do not replace it with manual branch pushes or force-push commands.
7. Report whether the command succeeded, including any build or Git authentication/push errors. A successful push confirms publication to the branch, not necessarily that GitHub Pages has finished serving the update; do not claim the live site is updated unless verified.

Do not commit source changes or modify deployment configuration unless the user separately requests it.
