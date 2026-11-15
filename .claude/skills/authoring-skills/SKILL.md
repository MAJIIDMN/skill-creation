---
name: authoring-skills
description: Creates and revises Agent Skills in this repository following its conventions, scaffolding from templates and validating before finishing. Use when the user asks to create, draft, improve, review, or publish a skill here, or says "make a skill", "new skill", or "write a skill".
metadata:
  internal: "true"
---

# Authoring skills

Published skills live in `skills/<name>/`. This skill itself is a repo helper and is not published.

## Workflow

1. **Pin down the job.** Ask for anything missing: what task the skill covers, two or three
   real requests that should trigger it, and what a good result looks like. Skip the questions
   the user already answered.
2. **Scaffold.** Choose `basic` for instructions only, `full` when the skill needs scripts,
   references, or assets:

   ```bash
   npm run new -- <name> --template <basic|full> --description "<what it does>. Use when <triggers>."
   ```

   Name it in lower-case kebab-case, preferably a gerund phrase (`processing-pdfs`). The name
   must not contain `claude` or `anthropic`.
3. **Write `SKILL.md`.** Add only what the agent would not know or do on its own. Write
   instructions in English unless the user asks otherwise; put trigger phrases in the user's
   language into the description.
4. **Write evals.** Add at least three scenarios to `evals/evals.json`: the common case, a
   casually phrased one, and an edge case.
5. **Validate.** Run `npm run validate -- skills/<name>` and fix every error and warning, then
   rerun until clean.
6. **Report.** Tell the user what was created and how to try it (`npm run link`, then a new
   session). Do not commit, tag, or publish unless asked.

## Building a separate skill repository

When the skills go into their own repository instead of this one, copy the skill folders and
the runtime files only. Run `npm run setup -- --name <name> --owner <owner> --readme` in the
new repository: it deletes the template-only files listed in `TEMPLATE_ONLY_PATHS`
(`scripts/lib/skill.mjs`), such as `docs/`, `templates/`, `AGENTS.md` and this helper skill. Never commit those files to a skill repository; `npm run check` fails while
they remain.

## Writing rules

- **Description**: third person, states what the skill does and when to use it, includes the
  words a user would actually type. 1024 characters at most, no angle brackets.
- **Body**: under 500 lines. The most important instructions go first.
- **Freedom**: give exact commands for fragile steps, and goals with reasons for judgment calls.
- **One default**: recommend one tool or approach, with an alternative only for a named case.
- **References**: move detail into `references/`, link each file directly from `SKILL.md`, and
  say when to read it. Files over 100 lines start with a `## Contents` list.
- **Scripts**: Node.js standard library only where possible, clear error messages that say how
  to fix the problem, and a comment justifying each constant. Say whether to run or read them.
- **Paths**: relative to the skill folder, forward slashes only.
- **No dated statements** such as "until next year, use the old API".

Full guidance: `docs/03-best-practices.md`. Frontmatter fields: `docs/frontmatter-reference.md`.
Release steps: `docs/05-publish-github.md` and `docs/06-publish-npm.md`.
