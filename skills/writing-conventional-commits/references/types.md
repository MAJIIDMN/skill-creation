# Commit types

## All types

| Type | Use for | Appears in changelog |
| --- | --- | --- |
| `feat` | A new capability for users | Yes, minor version bump |
| `fix` | A bug fix | Yes, patch version bump |
| `perf` | A change that only improves performance | Yes |
| `docs` | Documentation only | No |
| `refactor` | Code change with no behavior change | No |
| `test` | Adding or correcting tests | No |
| `build` | Build system or dependencies | No |
| `ci` | CI configuration and scripts | No |
| `style` | Formatting with no code meaning change | No |
| `chore` | Maintenance that fits nothing else | No |
| `revert` | Reverting an earlier commit | Depends on the reverted commit |

A commit with `!` or a `BREAKING CHANGE:` footer triggers a major version bump whatever its type.

## Close calls

- **`fix` or `refactor`**: if a user could observe the old behavior as wrong, it is `fix`.
- **`feat` or `fix`**: adding handling for a case that used to crash is `fix`; adding an option
  nobody had before is `feat`.
- **`build` or `chore`**: dependency updates are `build`; editing `.gitignore` is `chore`.
- **`docs` or `feat`**: documentation shipped with a feature goes in the `feat` commit; a
  standalone documentation change is `docs`.
- **Tests added with a fix**: keep them in the `fix` commit.

## Reverts

```
revert: feat(auth): add token refresh

This reverts commit 1a2b3c4.
```
