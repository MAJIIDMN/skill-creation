# Frontmatter fields

## Contents

- Specification fields (every agent)
- YAML pitfalls
- Claude Code-only fields
- Substitutions and dynamic context (Claude Code)
- Size limits

Frontmatter is the YAML block between two `---` lines, starting on the first line of
`SKILL.md`. If the YAML is invalid, the skill loads without metadata and never triggers on its
own.

## Specification fields (every agent)

From the [Agent Skills specification](https://agentskills.io/specification).

| Field | Required | Rules |
| --- | --- | --- |
| `name` | Yes | 1-64 characters; lower-case letters, digits and single hyphens; no leading or trailing hyphen; equal to the folder name. claude.ai and the Skills API reject names containing `claude` or `anthropic` |
| `description` | Yes | 1-1,024 characters; what the skill does and when to use it; no XML tags |
| `license` | No | A license name (`MIT`) or the name of a bundled license file |
| `compatibility` | No | Up to 500 characters on environment needs (runtime, system packages, network). Most skills need none |
| `metadata` | No | A map of string keys to string values, such as `version` or `author` |
| `allowed-tools` | No | Pre-approved tools, space-separated. Experimental; support differs between agents |

```yaml
---
name: pdf-processing
description: Extracts text and tables from PDF files, fills PDF forms, and merges PDFs. Use when working with PDF documents or when the user mentions PDFs, forms or document extraction.
license: Apache-2.0
compatibility: Requires Python 3.10+ and the pdfplumber package
metadata:
  author: example-org
  version: "1.0"
---
```

## YAML pitfalls

- Quote a value that contains `: ` or starts with `[`, `{`, `*`, `&`, `!`, `%`, `@` or a quote.
- Quote versions (`"1.0"`) so they stay strings.
- A long description can use a folded block:

  ```yaml
  description: >-
    Extracts text and tables from PDF files.
    Use when working with PDF documents.
  ```

- Tabs are not allowed for indentation.

## Claude Code-only fields

Other agents ignore these, and claude.ai and Skills API uploads reject them. Leave them out of
skills meant for several agents. Source: [Claude Code skills](https://code.claude.com/docs/en/skills).

| Field | Purpose |
| --- | --- |
| `when_to_use` | Extra trigger text appended to `description` (combined listing cap 1,536 characters) |
| `argument-hint` | Hint shown in autocomplete, e.g. `[issue-number]` |
| `arguments` | Named positional arguments for `$name` substitution |
| `disable-model-invocation` | `true`: only the user can run it with `/name`, for actions with side effects |
| `user-invocable` | `false`: hidden from the `/` menu; only the agent loads it |
| `allowed-tools` | Also accepts a YAML list; applies while the skill is active |
| `disallowed-tools` | Tools removed while the skill is active |
| `model` | Model for the rest of the turn |
| `effort` | `low`, `medium`, `high`, `xhigh` or `max` |
| `context` | `fork`: runs in a subagent without the conversation history |
| `agent` | Subagent type when `context: fork` |
| `hooks` | Hooks registered while the skill runs |
| `paths` | Glob patterns that limit automatic loading to matching files |
| `shell` | `bash` (default) or `powershell` for command injection |

## Substitutions and dynamic context (Claude Code)

| Placeholder | Becomes |
| --- | --- |
| `$ARGUMENTS` | Everything typed after `/skill-name` |
| `$ARGUMENTS[N]` or `$N` | The Nth argument, from 0 |
| `${CLAUDE_SKILL_DIR}` | The folder that holds `SKILL.md` |
| `${CLAUDE_PROJECT_DIR}` | The project root |

A line like ``- Changed files: !`git diff --name-only` `` runs the command before the agent
reads the skill and inserts its output. A failing command aborts the invocation, so append
`|| true` when failure is acceptable. Other agents do not expand any of these; cross-agent
skills use paths relative to the skill folder.

## Size limits

| Item | Limit |
| --- | --- |
| `name` | 64 characters |
| `description` | 1,024 characters |
| `compatibility` | 500 characters |
| `SKILL.md` body | Under 500 lines, about 5,000 tokens |
| Kept after context compaction in Claude Code | The first 5,000 tokens of each loaded skill |
