# 7. Installation and usage

Replace `USER/REPO`, `NAME`, and `PACKAGE-NAME` with your own.

## Pick a channel

| Need | Channel |
| --- | --- |
| Developing skills in this repo | `npm run link` |
| Installing into any agent from GitHub | `npx skills add USER/REPO` |
| Claude Code with versioned updates | Plugin marketplace |
| No extra CLI, or versions locked in a project | npm package |
| claude.ai (web and desktop) | ZIP upload |
| No tools at all | Copy the folder |

## Local development

```bash
npm run link                 # ~/.claude/skills/<name> -> this repo
npm run link -- --agents     # ~/.agents/skills/<name>
npm run link -- --dir PATH   # another folder, e.g. .claude/skills in a test project
npm run unlink
```

Edits to `SKILL.md` take effect immediately because the install is a symlink. A newly created
skill folder needs a new session or `/reload-skills`.

## The `skills` CLI (cross-agent)

Requires Node.js 22.20 or later.

```bash
npx skills add USER/REPO                    # choose skills and agents interactively
npx skills add USER/REPO --list             # only show what the repo contains
npx skills add USER/REPO -s skill-name      # a single skill
npx skills add USER/REPO -g                 # global (home folder) instead of the project
npx skills add USER/REPO -a claude-code     # a specific agent
npx skills add USER/REPO@v1.2.0             # pin to a tag or commit
npx skills add ./local/path                 # from a local folder

npx skills list                             # what is installed
npx skills check                            # any updates?
npx skills update                           # update
npx skills remove skill-name
```

Skills are installed into `.agents/skills/` and linked into each agent's folder. Project-level
installs are recorded in `skills-lock.json`; commit that file so the team uses the same
versions, and restore with `npx skills experimental_install`.

## Claude Code plugin

```bash
claude plugin marketplace add USER/REPO
claude plugin install NAME@NAME
claude plugin list
```

The same commands are available inside a session as `/plugin marketplace add USER/REPO` and
`/plugin install NAME@NAME`. On Claude Code 2.1.275 or later the two can be combined:

```
/plugin install NAME --marketplace USER/REPO
```

Plugin skills are prefixed with the plugin name: `/NAME:skill-name`. Updates arrive when
`version` in `plugin.json` changes:

```bash
claude plugin marketplace update NAME
claude plugin update NAME@NAME
```

To try the plugin without installing it: `claude --plugin-dir .` from the repo root.

## npm package

```bash
npx PACKAGE-NAME            # into ./.claude/skills
npx PACKAGE-NAME -g         # into ~/.claude/skills
npx PACKAGE-NAME --agents   # into ./.agents/skills
npx PACKAGE-NAME --list
```

Details, and how to use it as a dependency, are in [Publishing to npm](06-publish-npm.md).

## claude.ai

1. Create a ZIP with the skill folder at the top level:

   ```bash
   cd skills && zip -r ../skill-name.zip skill-name -x '*/evals/*'
   ```

2. On claude.ai open **Settings > Capabilities > Skills** and upload the ZIP.

Uploads accept only the fields `name`, `description`, `license`, `compatibility`, `metadata`,
and `allowed-tools`. Claude Code-only fields cause an "Unexpected key(s)" error; the validator
flags them as a `note`.

## Manual copy

```bash
cp -r skills/skill-name ~/.claude/skills/         # personal
cp -r skills/skill-name PROJECT/.claude/skills/   # one project, then commit
```

## Using a skill

- **Automatically.** Ask as usual. The agent loads the skill when its description matches.
- **Directly.** Type `/skill-name`, or `/NAME:skill-name` for a plugin skill. Text after the
  name is passed as arguments.
- **Checking.** Ask "What skills are available?" or look at the `/` menu.

In Claude Code, invocation can be controlled from the frontmatter:

| Setting | User can invoke | Agent can invoke |
| --- | --- | --- |
| (default) | Yes | Yes |
| `disable-model-invocation: true` | Yes | No |
| `user-invocable: false` | No | Yes |

Use `disable-model-invocation: true` for action skills that should run only on an explicit
command, such as a deploy.

Problems installing or using a skill: see [troubleshooting](troubleshooting.md).
