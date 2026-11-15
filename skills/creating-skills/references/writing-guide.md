# Writing guide

## Contents

- Concise instructions
- Degrees of freedom
- Descriptions that trigger
- Structure and progressive disclosure
- Workflows and feedback loops
- Output formats and examples
- Scripts
- Skeletons for common skill types
- Anti-patterns

Based on the [Agent Skills specification](https://agentskills.io/specification) and
[Anthropic's skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).

## Concise instructions

Assume the agent is capable. For every sentence ask: would the agent do the wrong thing
without it? If not, delete it.

````markdown
<!-- Good -->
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
PDF (Portable Document Format) is a common file format. To extract text you need a library.
There are many libraries available...
```

## Degrees of freedom

| Freedom | Form | Use when |
| --- | --- | --- |
| High | Goals, heuristics, reasons | Many approaches are valid (reviews, writing, design) |
| Medium | Pseudocode or a parameterized script | A preferred pattern exists, variation is fine |
| Low | Exact commands, "do not change this" | Fragile, ordered or destructive steps (migrations, releases) |

## Descriptions that trigger

- Third person: "Processes Excel files", never "I can help" or "You can use this".
- Capability first, then "Use when ..." with situations, file types, tool names and synonyms.
- Too many false triggers: narrow the wording. Never triggers: add the words users type.

```yaml
description: Analyzes Excel spreadsheets, builds pivot tables and charts. Use when the user shares .xlsx or .csv files, asks about spreadsheets or tabular data, or wants a pivot table.
```

## Structure and progressive disclosure

- `SKILL.md` is the table of contents: the default path plus pointers to detail.
- Link every reference directly from `SKILL.md` (one level deep). Chains such as
  `SKILL.md` → `a.md` → `b.md` lead agents to read files only partly.
- Split references by topic (`references/api-errors.md`, `references/billing.md`) so the agent
  loads only what the request needs, and say when to read each.
- Name files by content, not `doc2.md`.

## Workflows and feedback loops

- Number the steps of a multi-step task and give a checklist the agent copies and ticks.
- Feedback loop: run a checker, fix, rerun until it passes. This has the largest effect on
  output quality.
- Plan, validate, execute for batch or destructive work: the agent writes the plan to a file, a
  script checks it, and only then are changes applied.
- Write decision points explicitly: "Creating a new report? Follow A. Editing one? Follow B."

## Output formats and examples

- Required format: say it is required and give the template (inline or in `assets/`).
- Flexible format: give a template and say it may be adapted.
- Style: two or three input and output pairs teach more than a paragraph of adjectives.
- One term per concept throughout the skill.
- Explain why a rule exists; "do X because Y" is followed more reliably than capitals.

## Scripts

- Handle errors in the script with messages that say what to do:
  `Column "amount" not found. Available columns: date, total, customer.`
- Comment every constant with its reason; no magic numbers.
- Standard library only where possible; otherwise list the dependencies and how to install
  them in `compatibility` and the body. Some environments have no network access.
- Exit codes: 0 success, 1 problems found, 2 usage error. Print `OK` on success so the agent
  can loop until it sees it.
- Tell the agent whether to run the script ("run, do not read") or read it as a reference.

## Skeletons for common skill types

**Procedure** (deploy, release, migration): ordered steps with exact commands, a pre-flight
check, a verification step, and how to roll back.

**Convention** (commit style, code review, writing voice): the rules with the reason for each,
two or three examples of good and bad, and a checker script when the rules are mechanical.

**Tool or API wrapper**: when to use which command or endpoint, the parameters people get
wrong, error messages and their fixes; long API detail in `references/`.

**Generator** (reports, documents, configs): the inputs to collect, the template in `assets/`,
a validation step, and an example of a finished output.

**Domain knowledge** (schemas, business rules): a short map in `SKILL.md` and one reference
file per area, each with a line saying when to read it.

## Anti-patterns

| Anti-pattern | Fix |
| --- | --- |
| Vague description ("Helps with documents") | Name the capabilities and the triggers |
| Thousands of lines in `SKILL.md` | Move detail into `references/` |
| Nested references | Link every file from `SKILL.md` |
| Explaining common knowledge | Delete it |
| Five equivalent options | Recommend one default |
| Windows paths (`scripts\run.py`) | `scripts/run.py` |
| "ALWAYS" and "NEVER" everywhere | A few rules, each with its reason |
| One skill for a whole domain | One skill per job |
