---
name: writing-conventional-commits
description: Writes git commit messages in the Conventional Commits format from staged changes or a described change, and checks them with a bundled script. Use when the user asks to commit, write or fix a commit message, or mentions conventional commits, commitlint, or semantic-release.
license: MIT
compatibility: Requires git, and Node.js 20 or later for the check script.
metadata:
  version: "0.1.0"
---

# Writing conventional commits

Produce one commit message per logical change in the form `type(scope): subject`, so changelog
and release tools can read the history.

## Workflow

1. Read the change: `git diff --staged` (fall back to `git diff` when nothing is staged).
2. If the diff holds unrelated changes, propose splitting it into separate commits before writing.
3. Pick the type from the table below. Add a scope only when the repo's history already uses
   scopes (`git log --oneline -20`).
4. Write the message, then check it:

   ```bash
   node scripts/check-message.mjs "feat(auth): add token refresh"
   ```

   Fix every reported problem and rerun until it prints `OK`.
5. Show the message to the user. Commit only when they asked for a commit, not just a message.

## Format

```
type(scope): subject

body

footer
```

- **Subject**: imperative mood, lower case first letter, no trailing period, 72 characters or
  fewer including the type prefix.
- **Body** (optional): what changed and why, wrapped at 72 characters. Skip it when the subject
  says everything.
- **Footer** (optional): `BREAKING CHANGE: description`, or issue references such as `Closes #12`.
- A breaking change also takes `!` before the colon: `feat(api)!: drop v1 endpoints`.

## Types

| Type | Use for |
| --- | --- |
| `feat` | A new capability for users |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `refactor` | Code change with no behavior change |
| `test` | Adding or correcting tests |
| `chore` | Maintenance that fits nothing else |

The remaining types (`perf`, `build`, `ci`, `style`, `revert`) and how to choose between close
calls are in [references/types.md](references/types.md).

## Examples

Input: added a retry with backoff to the HTTP client after timeouts in production

```
fix(http): retry requests that time out

Requests to the billing API failed once under load. Retry up to three
times with exponential backoff before surfacing the error.
```

Input: renamed the `--out` flag to `--output`, old flag removed

```
feat(cli)!: rename --out flag to --output

BREAKING CHANGE: --out is no longer accepted; use --output.
```
