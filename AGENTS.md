# Agent guide

This repo is a template for creating and publishing Agent Skills.

## Commands

- `npm run new -- <name> [--template basic|full] [--description "..."]`: create a skill
- `npm run validate [-- path]`: check skills
- `npm run check`: strict validation + tests; run it before calling work done
- `npm run link`: install the skills into `~/.claude/skills` through symlinks

## Conventions

- Published skills live in `skills/<name>/`. The folder name equals the `name` field.
- Do not edit `templates/` when creating a skill; scaffold with `npm run new`.
- Skill instructions, docs, and tooling messages are written in English.
- Scripts use Node.js ESM (`.mjs`) and the standard library. The only dependency is `yaml`,
  used by development tooling only.
- Bump versions with `npm version`, never by editing `package.json` or `plugin.json` by hand.
- Do not commit, tag, or publish unless asked.

## Starting a skill repository from this template

A skill repository ships its skills, not this template's tooling. Never copy these
template-only files into it (the list lives in `TEMPLATE_ONLY_PATHS` in `scripts/lib/skill.mjs`):

- `docs/`, `templates/`, `AGENTS.md`, `CONTRIBUTING.md`, `.claude/CLAUDE.md`,
  `.claude/skills/authoring-skills/`, `skills/creating-skills/`
- `scripts/new-skill.mjs`, `scripts/setup.mjs`, `scripts/link.mjs`, `scripts/lib/template.mjs`
- `test/tooling.test.mjs`, and the `new`, `link`, `unlink`, `setup` scripts in `package.json`

Keep `skills/`, `bin/install.mjs`, `.claude-plugin/`, `package.json`, `package-lock.json`,
`README.md`, `CHANGELOG.md`, `LICENSE`, `.gitignore`, `.gitattributes`, `.editorconfig`,
`.github/`, `scripts/validate.mjs`, `scripts/sync-version.mjs`, `scripts/lib/skill.mjs`, and
`test/skills.test.mjs`.

After copying the template, run `npm run setup -- --name <name> --owner <owner> --readme`. It
renames the manifests and deletes every template-only file. If you copied files by hand
instead, delete them yourself. `npm run check` fails while any of them remain.

## The published skill

`skills/creating-skills/` is the only skill this template publishes. It must stay
self-contained: no imports from `scripts/` and no dependencies, because it is installed into
other projects. Keep its validator rules in step with `scripts/lib/skill.mjs`.

When asked to create or revise a skill, follow `.claude/skills/authoring-skills/SKILL.md`.
The full writing rules are in `docs/03-best-practices.md`.
