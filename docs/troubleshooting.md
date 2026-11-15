# Troubleshooting

## The skill does not trigger

1. Check that the `description` contains words a user would naturally type.
2. Ask "What skills are available?" to confirm the skill is listed.
3. Invoke it directly with `/skill-name`. If that works, the problem is the `description`.
4. Run `npm run validate`. Invalid frontmatter makes the skill load with no metadata.
5. Open a new session. A newly created skill folder is not always detected in a running
   session (`/reload-skills` in Claude Code).
6. If the skill uses `paths`, make sure the files being touched are inside the session's
   working directory.

In Claude Code, `claude --debug` shows parse errors, and `claude plugin validate
~/.claude/skills` finds `SKILL.md` files with broken frontmatter.

## The skill triggers too often

- Narrow the `description`: name more specific file types, contexts, or phrases.
- Add `disable-model-invocation: true` if the skill should only be invoked manually.

## The agent stops following the skill mid-session

- **A rule that must always hold**: move it into a hook. A skill is guidance, not enforcement.
- **Guidance that got skipped**: phrase it so it applies to the whole task, for example "Run
  the tests after every edit" rather than "Run the tests".
- **The conversation was compacted**: invoke the skill again. Only the start of a skill is
  kept, so put the most important instructions at the top.

## Descriptions are cut short

With many skills installed, Claude Code trims descriptions so the listing fits its character
budget (1% of the context window), starting with the least-used skills.

- Run `/doctor` to see what the skill listing costs.
- Shorten the `description` and put the main use case first.
- Raise the budget with the `skillListingBudgetFraction` setting or the
  `SLASH_COMMAND_TOOL_CHAR_BUDGET` environment variable.

## `<` and `>` show up as `&lt;` and `&gt;`

Do not use angle brackets in `description`. Use square brackets (`[branch]`) or the
`argument-hint` field.

## Validator errors

| Message | Fix |
| --- | --- |
| YAML frontmatter must open with `---` on the first line | Remove blank lines, comments, or a BOM before `---` |
| Frontmatter is not valid YAML | Quote values that contain `: ` or special characters |
| `name` must match the folder name | Make them identical |
| `description` still contains TODO | Write the real description |
| Link points to a file that does not exist | Fix the path; it is relative to the skill folder |
| Link points outside the skill folder | Copy the file into the skill folder; a skill must be self-contained |
| Versions are out of sync | Run `node scripts/sync-version.mjs`, and bump future versions with `npm version` |

## Git and GitHub

| Symptom | Fix |
| --- | --- |
| `Permission denied (publickey)` | The SSH key is not registered on GitHub; test with `ssh -T git@github.com` |
| `remote: Repository not found` | The repo does not exist, the name is wrong, or the account lacks access; check `git remote -v` |
| `failed to push some refs` (non-fast-forward) | `git pull --rebase origin main`, then push again |
| `src refspec main does not match any` | No commits yet, or the branch has another name; check `git branch` |
| A tag does not trigger the Release workflow | The tag was not pushed; use `git push --follow-tags` |
| Release workflow fails at "tag matches the package.json version" | The tag was created by hand; use `npm version` so tag and version always match |

## npm

| Symptom | Fix |
| --- | --- |
| `403 Forbidden` on publish | The name belongs to someone else or the version was already published; rename (use a scope) or bump the version |
| `402 Payment Required` | Scoped packages are private by default; add `--access public` |
| `ENEEDAUTH` | Run `npm login` first; in CI check the `NPM_TOKEN` secret |
| Publish asks for an OTP in CI | Use a Granular Access Token, not a classic token bound to 2FA |
| `--provenance` fails | The repo is private or `id-token: write` is missing; remove the flag for a private repo |
| The wrong files get published | Check `files` in `package.json` and `npm pack --dry-run` |

## Installation

| Symptom | Fix |
| --- | --- |
| `npx skills` fails to run | Requires Node.js 22.20+; check `node -v` |
| `npx skills add` finds no skills | Skills must be at `skills/<name>/SKILL.md`; test with `--list` |
| `Plugin "X" not found in marketplace` | The entry name in `marketplace.json` differs from `name` in `plugin.json` |
| Plugin updates do not arrive | `version` in `plugin.json` has not changed |
| `npm run link` skips a skill | A real folder with the same name already exists at the destination; move or delete it first |
| Upload to claude.ai: "Unexpected key(s)" | Remove Claude Code-only fields from the frontmatter |
