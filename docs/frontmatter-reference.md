# Frontmatter reference

Frontmatter is the YAML block between two `---` lines, starting on the **first line** of
`SKILL.md`. If the YAML is invalid, the skill loads with no metadata and will not trigger
automatically.

## Specification fields (portable)

Accepted by every agent that follows the [Agent Skills specification](https://agentskills.io/specification).

| Field | Required | Rules |
| --- | --- | --- |
| `name` | Yes | 1-64 characters; lowercase letters, digits, hyphens; no leading or trailing hyphen; no double hyphens; identical to the folder name. claude.ai and the Skills API reject names containing `claude` or `anthropic` |
| `description` | Yes | 1-1,024 characters; what it does and when to use it; no XML tags |
| `license` | No | A license name (e.g. `MIT`) or a pointer to a license file |
| `compatibility` | No | 500 characters at most; environment requirements (product, system packages, network access). Most skills do not need it |
| `metadata` | No | A map of keys to string values for your own data, e.g. `version`, `author` |
| `allowed-tools` | No | Pre-approved tools, space-separated. Experimental; support varies between agents |

```yaml
---
name: pdf-processing
description: Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.
license: Apache-2.0
compatibility: Requires Python 3.10+ and network access
metadata:
  author: example-org
  version: "1.0"
allowed-tools: Bash(git:*) Bash(jq:*) Read
---
```

YAML notes:

- Quote values that contain `: ` or start with a special character (`[`, `{`, `*`, `&`, `!`, `%`, `@`).
- Quote versions (`"1.0"`) so they are not read as numbers.
- A long description can use `>-` so it may span lines:

  ```yaml
  description: >-
    Extracts text and tables from PDF files.
    Use when working with PDF documents.
  ```

The `skills` CLI recognizes the key `metadata.internal: "true"`: the skill is hidden from
`npx skills add` unless `INSTALL_INTERNAL_SKILLS=1` is set. The helper skill
`.claude/skills/authoring-skills` uses it.

## Claude Code-only fields

Ignored by other agents. Uploads to claude.ai and the Skills API reject them with an
"Unexpected key(s)" error. Source: the [Claude Code skills documentation](https://code.claude.com/docs/en/skills).

| Field | Purpose |
| --- | --- |
| `when_to_use` | Extra trigger context; appended to `description` (the total is truncated at 1,536 characters) |
| `argument-hint` | Argument hint in autocomplete, e.g. `[issue-number]` |
| `arguments` | Named positional arguments for `$name` substitution |
| `disable-model-invocation` | `true`: only the user can invoke it |
| `user-invocable` | `false`: hidden from the `/` menu, only the agent invokes it |
| `allowed-tools` | Also accepts a YAML list; applies for the turn that invokes the skill |
| `disallowed-tools` | Tools removed while the skill is active |
| `model` | Model for the rest of the turn |
| `effort` | `low`, `medium`, `high`, `xhigh`, or `max` |
| `context` | `fork`: the skill runs in a subagent with no conversation history |
| `agent` | Subagent type when `context: fork` (`Explore`, `Plan`, `general-purpose`, or custom) |
| `background` | With `context: fork`; `false` waits for the result in the same turn |
| `hooks` | Hooks registered when the skill is invoked |
| `paths` | Glob patterns limiting automatic triggering to matching files |
| `shell` | `bash` (default) or `powershell` for command injection |

### Substitutions in the skill body (Claude Code)

| Placeholder | Becomes |
| --- | --- |
| `$ARGUMENTS` | Every argument after `/skill-name` |
| `$ARGUMENTS[N]` or `$N` | The Nth argument, starting at 0 |
| `$name` | A named argument from the `arguments` field |
| `${CLAUDE_SKILL_DIR}` | The folder containing `SKILL.md` |
| `${CLAUDE_PROJECT_DIR}` | The project root |
| `${CLAUDE_SESSION_ID}` | The session ID |

`${CLAUDE_SKILL_DIR}` is useful for running a bundled script regardless of where the skill is
installed, and it also works in `allowed-tools`:

```yaml
---
name: render-chart
description: Render a chart from a CSV file. Use when the user asks to plot or chart CSV data.
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/render.sh *)
---

Run `${CLAUDE_SKILL_DIR}/scripts/render.sh [csv-file]` to render the chart.
```

Other agents do not replace these placeholders. For cross-agent skills, write paths relative to
the skill folder (`scripts/render.sh`).

### Dynamic context injection (Claude Code)

A `!` followed by a command in backticks runs before the agent reads the skill, and its output
replaces the placeholder:

```markdown
- Changed files: !`git diff --name-only`
```

A failing command aborts the whole skill invocation, so append `|| true` to commands that are
allowed to fail.

## Size limits

| Item | Limit |
| --- | --- |
| `name` | 64 characters |
| `description` | 1,024 characters |
| `description` + `when_to_use` in the Claude Code skill listing | 1,536 characters |
| `compatibility` | 500 characters |
| `SKILL.md` body | Under 500 lines and 5,000 tokens recommended |
| After context compaction in Claude Code | The first 5,000 tokens of each skill are kept |
