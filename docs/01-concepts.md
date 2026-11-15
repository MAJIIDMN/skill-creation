# 1. Concepts

## What a skill is

A skill is a folder containing a `SKILL.md` file: written instructions an agent loads when a
relevant task comes up. A skill teaches the agent knowledge or procedures it does not have,
such as team conventions, multi-step workflows, or how to use a tool.

```
skill-name/
├── SKILL.md          # Required: metadata + instructions
├── references/       # Optional: detailed documents, read when needed
├── scripts/          # Optional: code the agent runs
├── assets/           # Optional: templates, schemas, data
└── evals/            # Optional: test scenarios
```

`SKILL.md` has two parts: YAML frontmatter and a Markdown body.

```markdown
---
name: skill-name
description: What this skill does and when to use it.
---

# Title

Instructions for the agent.
```

The format is an open standard ([agentskills.io](https://agentskills.io)), so one skill can be
used across many agents.

## How agents load skills

Agents load skills in stages. This is what lets dozens of skills be installed without filling
the context window.

| Stage | What loads | When | Cost |
| --- | --- | --- | --- |
| 1. Metadata | `name` and `description` | Start of every session, for every skill | About 100 tokens per skill |
| 2. Instructions | The whole `SKILL.md` body | When the agent judges the skill relevant, or the user types `/skill-name` | Under 5,000 tokens recommended |
| 3. Resources | Files in `references/`, `scripts/`, `assets/` | Only when the instructions point to them | Zero until read; scripts cost only their output |

Three practical consequences:

- **The `description` decides everything.** The agent chooses a skill from its name and
  description alone. The best instructions are useless if the description does not match what
  the user asks for.
- **The `SKILL.md` body must be concise.** Once loaded, it stays in context for the session and
  competes with the conversation.
- **Detail can be long as long as it is separate.** Full API documentation or large data tables
  cost nothing while they sit in their own files.

## When to create a skill

Create a skill when you keep explaining the same thing to the agent: a procedure, an output
format, domain rules, or how to use an internal tool.

Do not create a skill for:

- things the agent already does well unaided;
- rules that must hold every time without exception (use a hook or a linter, because a skill is
  guidance that can be missed);
- facts about one project that are always relevant (put them in `CLAUDE.md` or `AGENTS.md`).

## Where skills live

| Location | Scope |
| --- | --- |
| `~/.claude/skills/<name>/` | Personal, all projects (Claude Code) |
| `.claude/skills/<name>/` | One repo; commit it to share with the team (Claude Code) |
| `.agents/skills/<name>/` | Cross-agent location used by the `skills` CLI, Codex, and others |
| `<plugin>/skills/<name>/` | Part of a Claude Code plugin, invoked as `/plugin:name` |

This repo keeps the skills it publishes in `skills/`. All three distribution channels recognize
that layout: the `npx skills` CLI, Claude Code plugins, and npm packages.

## Portability

Frontmatter fields fall into two groups.

- **Specification fields** (`name`, `description`, `license`, `compatibility`, `metadata`,
  `allowed-tools`): accepted by every agent.
- **Claude Code fields** (`context`, `paths`, `disable-model-invocation`, and others): ignored
  by other agents, and rejected with an error when the skill is uploaded to claude.ai or the
  Skills API.

For skills shared publicly, stick to specification fields unless the skill targets Claude Code
only. The full list is in the [frontmatter reference](frontmatter-reference.md).

Next: [Creating a skill](02-creating-a-skill.md)
