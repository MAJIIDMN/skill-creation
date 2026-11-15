---
name: creating-skills
description: Creates Agent Skills (a folder with a SKILL.md, plus optional references, scripts, assets and evals) for any task the user wants an agent to do better, from capturing the workflow to scaffolding, writing, validating and testing the skill. Use when the user asks to create, make, write, build, draft, improve or review a skill, turn a workflow, prompt, checklist or document into a skill, "teach the agent" a procedure, or mentions SKILL.md, Agent Skills, Claude Code skills or skill frontmatter.
license: MIT
compatibility: Requires Node.js 20 or later for the bundled scripts.
metadata:
  version: "0.1.0"
---

# Creating skills

A skill is a folder whose `SKILL.md` teaches an agent one job. The agent sees only the `name`
and `description` until a request matches; then it reads the body, and opens the other files
only when the body points to them. Everything below serves that loading model: a description
that triggers at the right time, a short body, and detail pushed into files read on demand.

## Workflow

Copy this checklist and tick each step:

```
- [ ] 1. Capture the job
- [ ] 2. Choose the location and the shape
- [ ] 3. Scaffold
- [ ] 4. Write the frontmatter
- [ ] 5. Write the body and the bundled files
- [ ] 6. Write the evals
- [ ] 7. Validate until clean
- [ ] 8. Test in a fresh session and iterate
- [ ] 9. Report
```

### 1. Capture the job

Collect only what is missing from the conversation; do not ask about anything the user already
said. Look at existing material first (a runbook, a prompt they keep pasting, a past chat, the
repository's own conventions), since a skill built from real practice beats one built from
guesses.

- **The task**: what the agent should do, and what a good result looks like.
- **Triggers**: two or three real requests, in the user's words, that should load the skill,
  and one similar request that should not.
- **What the agent gets wrong today**: the mistakes, missing knowledge or preferences the skill
  must fix. A skill only earns its place by changing behavior.
- **Constraints**: tools, languages, files, formats, and anything that must never happen.

If the request is really several jobs (for example "handle all our git work"), propose one
skill per job and confirm before building more than one.

### 2. Choose the location and the shape

Location, unless the user names one:

| Who uses it | Where |
| --- | --- |
| Everyone working in this project, with Claude Code | `.claude/skills/<name>/` in the project |
| Only this user, in every project, with Claude Code | `~/.claude/skills/<name>/` |
| Codex, Cursor and other agents that read the shared folder | `.agents/skills/<name>/` in the project |
| A skill collection repository | `skills/<name>/` |
| claude.ai or the Skills API | Build it in a folder, then upload it as a zip |

Shape: start with `SKILL.md` alone. Add `references/` when there is detail only some requests
need, `scripts/` when a step is fragile or repetitive enough that code does it better than
prose, `assets/` for templates the output must follow, and `evals/` always.

### 3. Scaffold

Run the bundled script (do not read it):

```bash
node scripts/init-skill.mjs <name> --dir <parent-folder> [--full]
```

It creates `<parent-folder>/<name>/` with a `SKILL.md` skeleton and `evals/evals.json`, and
with `--full` also `references/`, `scripts/` and `assets/`. It refuses to overwrite an existing
folder. Name the skill in lower-case kebab-case, preferably a gerund phrase
(`processing-invoices`), never containing `claude` or `anthropic`.

### 4. Write the frontmatter

```yaml
---
name: processing-invoices
description: Extracts line items, totals and tax from invoice PDFs and checks them against purchase orders. Use when the user shares an invoice, asks to reconcile invoices, or mentions accounts payable or PO matching.
---
```

- `name` equals the folder name.
- `description` is the only text the agent sees before choosing the skill, so it decides
  whether the skill is ever used. Third person, the main capability first, then "Use when"
  with the words users actually type (file types, tool names, synonyms). At most 1,024
  characters, no angle brackets.

Optional fields (`license`, `compatibility`, `metadata`, `allowed-tools`) and the Claude
Code-only fields (`disable-model-invocation`, `context: fork`, `paths`, ...) are in
[references/frontmatter.md](references/frontmatter.md).

### 5. Write the body and the bundled files

- **Only what the agent would not do on its own.** The agent is already capable; every line
  costs context in every session that loads the skill. Cut general knowledge.
- **Most important first.** Lead with the default path for the common request. Long sessions
  may keep only the top of the skill.
- **Match freedom to fragility.** Exact commands for fragile or ordered steps, goals and
  reasons for judgment calls.
- **One default.** Recommend one tool or approach, and an alternative only for a named case.
- **Feedback loops.** Where output can be checked, add "run the check, fix, rerun until it
  passes".
- **Examples** as input and output pairs when style or format matters.
- **Under 500 lines.** Move detail into `references/<topic>.md`, link each file directly from
  `SKILL.md` and say when to read it. Files over 100 lines start with `## Contents`.
- **Scripts** use the standard library where possible, handle errors with messages that say how
  to fix the problem, and comment every constant. Say whether the agent should run or read each.
- **Paths** are relative to the skill folder, with forward slashes.

Patterns, templates for common skill types, and anti-patterns are in
[references/writing-guide.md](references/writing-guide.md). Read it before writing a skill with
scripts, a multi-step workflow, or a required output format.

### 6. Write the evals

Put at least three scenarios in `evals/evals.json`: the common case phrased precisely, the same
task phrased casually, and an edge case. Each has a realistic `prompt`, an `expected_output`,
and `assertions` that can be checked as pass or fail. Format and the with/without comparison
are in [references/evaluation.md](references/evaluation.md).

### 7. Validate until clean

```bash
node scripts/validate-skill.mjs <path-to-skill>
```

It checks the frontmatter, the name and description rules, body length, links, reference
tables of contents and the evals file. Fix every error and warning, then rerun until it prints
`OK`. Inside a repository that has its own validator (for example `npm run validate`), run that
one as well.

### 8. Test in a fresh session and iterate

The session that wrote the skill already knows the answers, so it cannot judge the skill.
Open a new session (or a subagent with no history) and try the trigger requests from step 1,
the request that should not trigger, and one eval scenario. When the skill is not used, fix the
`description`; when it is used but the result is wrong, fix the body. See
[references/evaluation.md](references/evaluation.md) for running the evals with and without the
skill.

### 9. Report

Tell the user where the skill is, what it covers, how to try it (a new session, or
`/<name>` in Claude Code), and what was not tested. Do not commit, publish or upload it unless
the user asked.

## Improving an existing skill

Read the whole skill folder first. Run the validator, then run its evals or trigger requests in
a fresh session to see the actual failure before editing. Change the smallest thing that fixes
the cause: the description for triggering problems, the body for behavior, a script for steps
the agent keeps getting wrong. Keep the existing structure and voice unless the user asks for a
rewrite.

## Rules

- **One job per skill.** A skill that does many things triggers vaguely and loads instructions
  the task does not need.
- **No secrets** (keys, tokens, internal URLs with credentials) in any skill file; skills are
  copied and shared.
- **No dated statements** such as "until next year use the old API"; write the current way.
- **Absolute requirements belong in tooling.** If something must always happen, a hook, linter
  or CI check enforces it; the skill can explain it.
