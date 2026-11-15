# Evaluating a skill

## Contents

- Three layers of testing
- The evals file
- Writing assertions
- Running with and without the skill
- Reading the results and iterating

## Three layers of testing

| Layer | Question | How |
| --- | --- | --- |
| Static validation | Is the skill well formed? | `node scripts/validate-skill.mjs <path>` |
| Trigger testing | Does it load for the right requests, and only those? | A fresh session |
| Output evaluation | Is the result better than without the skill? | `evals/evals.json` |

Trigger testing: in a new session, try natural requests that do not name the skill, a similar
request that is out of scope, and (in Claude Code) `/skill-name`. Asking "what skills are
available?" confirms it is installed. A skill that never loads almost always has a description
problem.

## The evals file

`evals/evals.json` inside the skill folder:

```json
{
  "skill_name": "csv-analyzer",
  "evals": [
    {
      "id": 1,
      "prompt": "I have monthly sales in data/sales_2025.csv. Find the top 3 months by revenue and chart them.",
      "expected_output": "A bar chart of the top 3 months by revenue with labeled axes.",
      "files": ["evals/files/sales_2025.csv"],
      "assertions": [
        "The output includes a chart image file",
        "The chart shows exactly 3 months",
        "Both axes are labeled"
      ]
    }
  ]
}
```

- `skill_name` equals the skill's `name`. `files` paths are relative to the skill folder and
  must exist.
- At least three scenarios: precise, casual, and an edge case (ambiguous request, bad input,
  the case the skill must refuse or hand back).
- Use real context (file names, column names, error text), not "process this data".

## Writing assertions

| Good | Weak |
| --- | --- |
| "The output file is valid JSON" | "The output is good" |
| "The report lists at least 3 recommendations" | "Uses exactly the phrase 'Total Revenue: $X'" |
| "The agent asks before deleting files" | "The agent is careful" |

Add or sharpen assertions after seeing the first outputs. Style and design qualities that do
not reduce to pass or fail get a human review instead.

## Running with and without the skill

Run each scenario twice from a clean context: once with the skill and once without it (or with
the previous version). Subagents work well because each starts empty. Keep results outside the
skill folder, for example:

```
<skill-name>-workspace/iteration-1/<scenario>/with_skill/
<skill-name>-workspace/iteration-1/<scenario>/without_skill/
```

Grade every assertion as pass or fail with evidence quoted from the output, with no benefit of
the doubt. Record time and tokens too: a large quality gain justifies some cost, a small gain
for double the tokens may not.

## Reading the results and iterating

- Passes in both configurations: the assertion measures nothing; replace it.
- Fails in both: the assertion or the instructions are wrong; fix one.
- Passes only with the skill: this is the skill's value; protect it.
- Varies between runs: the instructions are ambiguous; add an example or a rule with a reason.

Fix the cause, not the single example. When results plateau, try removing instructions; a
shorter skill that scores the same is better. Turn anything the agent keeps rewriting by hand
into a bundled script.
