# skill-creation

A template repo for building any Agent Skill, from idea to installed: scaffold, validate, test,
then publish to GitHub and npm.

Skills built here follow the [open Agent Skills format](https://agentskills.io/specification),
so they work in Claude Code, claude.ai, Codex, Cursor, and other agents that support the format.

## Quick start

Requires Node.js 20 or later (22.20+ if you want to use the `npx skills` CLI).

```bash
npm install

# 1. Create a skill from a template
npm run new -- summarizing-meetings --description "Summarizes meeting transcripts into decisions and action items. Use when the user shares a transcript or asks for meeting notes."

# 2. Write the instructions in skills/summarizing-meetings/SKILL.md

# 3. Validate
npm run validate

# 4. Install locally through a symlink, then try it in a new agent session
npm run link
```

If you use this repo as a template for a new skill collection, replace its identity once:

```bash
npm run setup -- --name my-skills --owner github-user --author "Your Name" --readme
```

In Claude Code, you can simply ask "create a skill for X" inside this repo. The helper skill
`authoring-skills` in `.claude/skills/` guides the agent through the workflow above.

## Installing skills from this repo

```bash
# Any agent that supports Agent Skills
npx skills add MAJIIDMN/skill-creation

# Claude Code, as a plugin (one step, Claude Code 2.1.275+)
/plugin install skill-creation --marketplace MAJIIDMN/skill-creation
```

Other methods are in [Installation and usage](docs/07-installation-and-usage.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run new -- <name> [--template basic\|full]` | Creates a new skill in `skills/<name>/` |
| `npm run validate [-- path] [-- --strict]` | Checks skills against the specification and best practices |
| `npm test` | Runs the validator, template, and example script tests |
| `npm run check` | Strict validation + tests (used by CI and before publishing) |
| `npm run link` / `npm run unlink` | Installs or removes the skills in `~/.claude/skills` through symlinks |
| `npm run setup -- --name ... --owner ...` | Replaces the name, owner, and URLs in every manifest |
| `npm version patch\|minor\|major` | Bumps the version in `package.json` and `plugin.json`, then commits and tags |

## Structure

```
.
├── skills/                      # Published skills, one folder each
│   └── writing-conventional-commits/   # Full example: SKILL.md, references, scripts, evals
├── templates/
│   ├── basic/                   # SKILL.md only
│   ├── full/                    # SKILL.md + references/ + scripts/ + assets/ + evals/
│   └── README.tmpl.md           # README for a skill collection (used by `setup --readme`)
├── scripts/                     # Node tooling: new, validate, link, setup, sync-version
├── bin/install.mjs              # Installer behind `npx <package>`
├── test/                        # Tests (node:test)
├── docs/                        # Full guides
├── .claude/skills/authoring-skills/    # Helper skill for this repo (not published)
├── .claude-plugin/              # plugin.json + marketplace.json for Claude Code
└── .github/workflows/           # CI and automated releases
```

## Guides

Read them in order for the full path from zero to ready to use.

1. [Concepts](docs/01-concepts.md): what a skill is and how agents load it
2. [Creating a skill](docs/02-creating-a-skill.md): step by step
3. [Best practices](docs/03-best-practices.md): writing skills that agents actually use
4. [Testing and evaluation](docs/04-testing-and-evaluation.md): proving a skill works
5. [Publishing to GitHub](docs/05-publish-github.md): commit, push, tag, release, marketplace
6. [Publishing to npm](docs/06-publish-npm.md): the Node.js package and `npx`
7. [Installation and usage](docs/07-installation-and-usage.md): every way to install a skill

Reference: [frontmatter](docs/frontmatter-reference.md), [checklist](docs/checklist.md),
[troubleshooting](docs/troubleshooting.md).

## Sources

These guides are based on the following official documentation.

- [Agent Skills specification](https://agentskills.io/specification)
- [Evaluating skill output quality](https://agentskills.io/skill-creation/evaluating-skills)
- [Skill authoring best practices (Anthropic)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- [Skills in Claude Code](https://code.claude.com/docs/en/skills)
- [Claude Code plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces) and the [plugin manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference)
- [The `skills` CLI (vercel-labs/skills)](https://github.com/vercel-labs/skills)

## License

[MIT](LICENSE)
