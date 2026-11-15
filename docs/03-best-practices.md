# 3. Best practices

A summary of [Anthropic's official guide](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices),
the [Agent Skills specification](https://agentskills.io/specification), and the
[Claude Code documentation](https://code.claude.com/docs/en/skills).

## Concise is key

The context window is a shared resource. Assume the agent is already smart, and test every
sentence with one question: does the agent really need this?

````markdown
<!-- Good: about 50 tokens -->
## Extract PDF text

Use pdfplumber:

```python
import pdfplumber
with pdfplumber.open("file.pdf") as pdf:
    text = pdf.pages[0].extract_text()
```
````

```markdown
<!-- Bad: explains what the agent already knows -->
## Extract PDF text

PDF (Portable Document Format) is a common file format that contains text and images.
To extract text you need a library. There are many libraries available, but...
```

## Set the right degree of freedom

Match how strict the instructions are to how fragile the task is.

| Freedom | Form of instruction | Use when |
| --- | --- | --- |
| High | Direction and heuristics in prose | Many approaches are valid; decisions depend on context (e.g. code review) |
| Medium | Pseudocode or parameterized scripts | A preferred pattern exists, some variation is fine |
| Low | Exact commands, "do not modify" | Fragile operations, mandatory order, critical consistency (e.g. database migrations) |

Picture the agent walking a path: on a narrow bridge, give guardrails; in an open field, a
direction is enough.

## Names

- Lowercase letters, digits, hyphens; 64 characters at most; identical to the folder name.
- Gerund phrases are recommended: `processing-pdfs`, `analyzing-spreadsheets`. Noun phrases
  (`pdf-processing`) also work. Use one pattern consistently within a collection.
- Avoid vague names (`helper`, `utils`, `tools`) and overly generic ones (`documents`, `data`).
- Do not include `claude` or `anthropic`.

## Descriptions

- **Third person.** The description is injected into the system prompt, and an inconsistent
  point of view hurts skill selection. Write "Processes Excel files", not "I can help you" or
  "You can use this".
- **What and when.** State the capability, then the triggers: file types, keywords, situations.
- **Real keywords.** Use the terms users type, including file extensions and synonyms.
- **Main use case first.** The skill listing can be truncated.
- 1,024 characters at most, no XML tags.

```yaml
description: Analyze Excel spreadsheets, create pivot tables, generate charts. Use when analyzing Excel files, spreadsheets, tabular data, or .xlsx files.
```

If a skill triggers too often, narrow the description. If it rarely triggers, add the missing
keywords.

## Structure and progressive disclosure

- Keep the `SKILL.md` body under 500 lines. Treat it as a table of contents that points to detail.
- Put the most important instructions at the top. After a long conversation is compacted, the
  agent may keep only the start of the skill.
- **References one level deep.** Link every reference file directly from `SKILL.md`. A chain of
  `SKILL.md` → `a.md` → `b.md` leads the agent to read only part of a file.
- Reference files over 100 lines start with a table of contents (`## Contents`).
- Organize references by domain (`references/finance.md`, `references/sales.md`) so the agent
  loads only what is relevant.
- Name files descriptively: `form-validation-rules.md`, not `doc2.md`.
- Say when a file should be read: "For tracked changes, see [REDLINING.md](REDLINING.md)".

## Workflows and feedback loops

- Break complex tasks into sequential steps. For long workflows, provide a checklist the agent
  copies and ticks off as it goes.
- Build a **feedback loop**: run a checker → fix → repeat until it passes. This pattern has the
  largest effect on output quality.
- For batch or destructive operations, use **plan → validate → execute**: the agent writes a
  plan to a structured file, a script validates it, and only then are changes applied.
- For branching, write the decision points explicitly ("Creating new content? Follow A.
  Editing? Follow B.").

## Content

- **One term per thing.** Do not alternate between "endpoint", "URL", and "route".
- **One default.** Recommend one tool, with an alternative only for a clearly named case. A
  list of five libraries confuses the agent.
- **Nothing that goes stale.** Do not write "before August, use the old API". Write the current
  way, and keep the old way in an "Old patterns" section if it is needed.
- **Concrete examples.** Input-output pairs convey style better than descriptions.
- **Explain why.** "Do X because Y" is followed more reliably than "ALWAYS do X". Capitals
  everywhere mean nothing stands out.
- **Output templates.** For a required format, say it is required and give the template. For a
  flexible format, say it may be adapted.

## Scripts

- **Solve, don't defer.** Handle error conditions inside the script; do not let it fail and
  hope the agent finds a way out.
- **Actionable error messages.** Example: `Field 'signature_date' not found. Available fields:
  customer_name, order_total`.
- **No magic numbers.** Comment the reason for every constant.
- **Declared dependencies.** List required packages and how to install them; do not assume they
  are present. Standard library only is safest, because some environments (the Skills API) have
  no network access.
- **Run or read.** State the intent: "Run `analyze.py`" or "See `analyze.py` for the algorithm".
- **Forward-slash paths**, relative to the skill folder. Backslashes fail on Unix.
- **MCP tools** are written with their full name: `ServerName:tool_name`.

## Evaluation and iteration

- **Build evaluations before writing at length.** Run the task without the skill, record the
  failures, write three scenarios, then write just enough instruction to pass them.
- **Two instances.** One session helps write the skill; a second, clean session uses it.
  Observe the second and bring what you find back to the first.
- **Watch how the agent navigates.** A file that is never opened may be unnecessary. A file
  that is always opened may belong in `SKILL.md`.
- **Test on every model you will use.** Small models need more guidance; large models are
  distracted by over-explanation.
- **Generalize.** Fix the underlying cause instead of patching one test example.

## Anti-patterns

| Anti-pattern | Fix |
| --- | --- |
| Vague description ("Helps with documents") | Name specific capabilities and triggers |
| `SKILL.md` thousands of lines long | Move detail into `references/` |
| Nested references | Link everything directly from `SKILL.md` |
| Explaining common knowledge | Delete it |
| Many equivalent options | Pick one default |
| Windows paths (`scripts\x.py`) | `scripts/x.py` |
| Absolute rules in a skill | Move them into a hook or linter |
| A skill that does too many things | Split into several focused skills |

Next: [Testing and evaluation](04-testing-and-evaluation.md)
