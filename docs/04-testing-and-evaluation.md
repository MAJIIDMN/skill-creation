# 4. Testing and evaluation

There are three layers of testing, cheapest first.

| Layer | Answers | Tool |
| --- | --- | --- |
| Static validation | Is the skill valid according to the specification? | `npm run validate` |
| Trigger testing | Is the skill used for the right requests? | A new agent session |
| Output evaluation | Is the result better than without the skill? | `evals/evals.json` |

## Static validation

```bash
npm run validate                     # all skills
npm run validate -- skills/name      # one skill
npm run validate -- --strict         # warnings count as failures
npm run validate -- --json           # JSON output for tooling
npm run check                        # strict validation + tests
```

What is checked:

- frontmatter starts on the first line and is valid YAML;
- `name`: format, length, reserved words, match with the folder name, duplicates;
- `description`: present, length, XML tags, leftover `TODO`, point of view, trigger wording;
- `compatibility`, `metadata`, and unknown fields;
- length of the `SKILL.md` body;
- links to local files: they exist, stay inside the skill folder, and use no backslashes;
- reference files: table of contents for long files, no nesting;
- `evals/evals.json`: valid JSON, correct structure, input files exist;
- matching versions and names across `package.json`, `plugin.json`, and `marketplace.json`.

Extra checks from the official tools:

```bash
claude plugin validate .                 # plugin and marketplace manifests
npx skills add . --list                  # skills the skills CLI discovers
```

Scripts inside a skill should have their own tests in the `test/` folder, written with
`node:test`: run the script with `execFileSync` and assert on its output and exit code.

## Trigger testing

Install the skill with `npm run link`, open a new session, and try three kinds of request:

1. **Should trigger**: natural requests that do not name the skill, in several styles.
2. **Should not trigger**: requests that are similar but out of scope.
3. **Direct invocation**: `/skill-name`.

Ask "What skills are available?" to confirm the skill is listed. When a skill is not used, the
problem is almost always the `description`.

## Output evaluation

### Write scenarios

Store them in `evals/evals.json` inside the skill folder.

```json
{
  "skill_name": "csv-analyzer",
  "evals": [
    {
      "id": 1,
      "prompt": "I have a CSV of monthly sales data in data/sales_2025.csv. Can you find the top 3 months by revenue and make a bar chart?",
      "expected_output": "A bar chart image showing the top 3 months by revenue, with labeled axes and values.",
      "files": ["evals/files/sales_2025.csv"],
      "assertions": [
        "The output includes a bar chart image file",
        "The chart shows exactly 3 months",
        "Both axes are labeled"
      ]
    }
  ]
}
```

- Start with two or three scenarios, and add more after seeing the first results.
- Vary the style: casual, precise, with typos.
- Include at least one edge case.
- Use real context (file names, column names), not "process this data".

### Run with and without the skill

Run each scenario twice in a clean context: once with the skill and once without it (or with
the previous version). The difference shows what the skill is worth.

Store results in a workspace folder outside the skill folder:

```
csv-analyzer-workspace/
└── iteration-1/
    ├── eval-top-months-chart/
    │   ├── with_skill/
    │   │   ├── outputs/
    │   │   ├── timing.json      # {"total_tokens": 84852, "duration_ms": 23332}
    │   │   └── grading.json
    │   └── without_skill/
    │       └── ...
    └── benchmark.json
```

`*-workspace/` folders are already in `.gitignore`.

In Claude Code, the fastest way is to ask the agent to run them with subagents, each of which
starts from an empty context:

```text
Run the evals for the skill in skills/csv-analyzer. For each scenario in evals/evals.json,
run one subagent with the skill and one without. Save outputs to
csv-analyzer-workspace/iteration-1/, grade every assertion with evidence, then write benchmark.json.
```

The official `skill-creator` plugin automates this workflow (running, grading, benchmarking,
blind comparison between versions, description tuning):

```bash
claude plugin install skill-creator@claude-plugins-official
```

Then ask: "evaluate my csv-analyzer skill with skill-creator".

### Write assertions

Add assertions after seeing the first outputs, because that is often when it becomes clear
what a good result looks like.

| Good | Weak |
| --- | --- |
| "The output file is valid JSON" | "The output is good" (vague) |
| "The report includes at least 3 recommendations" | "Uses exactly the phrase 'Total Revenue: $X'" (too brittle) |

Qualities that are hard to turn into pass/fail (writing style, design) are judged by human
review.

### Grade and aggregate

Each assertion is graded pass or fail **with evidence** from the output. Give no benefit of
the doubt: a section titled "Summary" containing one vague sentence still fails.

`benchmark.json` aggregates pass rate, time, and tokens for both configurations along with the
difference. A skill that adds 13 seconds but lifts the pass rate by 50 points is worth keeping.
A skill that doubles token use for a 2-point gain may not be.

### Read the patterns

- Assertions that **always pass in both configurations** measure nothing. Remove them.
- Assertions that **always fail in both** may be miswritten or too hard. Fix them.
- Assertions that **pass only with the skill** show where the skill adds value. Understand why.
- Results that **vary between runs** point to ambiguous instructions. Add examples.

### Iterate

1. Give the failed assertions, review notes, execution transcripts, and the current `SKILL.md`
   to the agent, and ask for proposed improvements.
2. Review and apply them.
3. Rerun every scenario in `iteration-N+1/`.
4. Grade, aggregate, review.

Stop when the results satisfy you or no meaningful improvement remains. Guidelines while
improving: generalize from feedback, keep the skill lean (try removing instructions when
results plateau), and turn anything the agent keeps rewriting into a bundled script.

Next: [Publishing to GitHub](05-publish-github.md)
