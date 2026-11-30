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

When asked to create or revise a skill, follow `.claude/skills/authoring-skills/SKILL.md`.
The full writing rules are in `docs/03-best-practices.md`.
