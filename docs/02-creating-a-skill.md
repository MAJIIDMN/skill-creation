# 2. Creating a skill

The full workflow from idea to a skill you can try. The examples on this page build a skill
called `summarizing-meetings`.

## Step 0: Set up the repo

```bash
git clone git@github.com:USER/REPO.git
cd REPO
npm install
```

If the repo was just created from the template, replace its identity first:

```bash
npm run setup -- --name my-skills --owner github-user --author "Your Name" --readme
```

That updates `package.json`, `plugin.json`, `marketplace.json`, and `LICENSE`. The `--readme`
option overwrites `README.md` with a README for a skill collection.

## Step 1: Do the task without a skill first

Before writing anything, complete the same task with the agent using ordinary prompts, and
note:

- which context you had to explain repeatedly;
- where the agent went wrong or needed correcting;
- what a result you consider correct looks like.

Those notes are the content of the skill. A skill written from real failures is far more useful
than one written from guesses. Keep two or three of those real requests, because they become
the test scenarios in step 5.

## Step 2: Scaffold

```bash
npm run new -- summarizing-meetings
```

Pick the template that fits:

| Template | Contents | Use when |
| --- | --- | --- |
| `basic` (default) | `SKILL.md` | The skill is instructions only |
| `full` | `SKILL.md`, `references/`, `scripts/`, `assets/`, `evals/` | It needs scripts, reference documents, or output templates |

```bash
npm run new -- summarizing-meetings --template full
```

Naming rules: lowercase letters, digits, and hyphens; 64 characters at most; no `claude` or
`anthropic`; identical to the folder name. A gerund phrase such as `processing-pdfs` is
recommended. Avoid vague names such as `helper`.

## Step 3: Write the `description`

This is the most important part. The formula: **what it does + when to use it**, in the third
person, using the words a user actually types.

```yaml
# Weak: the agent cannot tell when to use it
description: Helps with meetings.

# Strong
description: Summarizes meeting transcripts into decisions, action items with owners, and open questions. Use when the user shares a transcript or recording notes, or asks for meeting minutes or a recap.
```

The limit is 1,024 characters, with no angle brackets (`<`, `>`). Put the main use case first,
because the skill listing can be truncated when many skills are installed.

An English description is the safest choice across agents. If users will phrase requests in
another language, add trigger words in that language too.

## Step 4: Write the instructions

Fill in `SKILL.md` below the frontmatter. A common order:

1. One or two sentences on the goal and what a good result looks like.
2. A step-by-step workflow.
3. Rules the agent would not follow unprompted, each with its reason.
4. Example input and output.

Guidelines while writing:

- Write only what the agent does not already know. It does not need PDFs explained.
- Give exact commands for fragile steps, and goals for steps that need judgment.
- Stay under 500 lines. Move detail into `references/` and link it directly from `SKILL.md`,
  saying when to read it.

Details are in [best practices](03-best-practices.md).

### Adding scripts

Use scripts for deterministic work: validation, conversion, calculation. A script is more
reliable than code the agent rewrites each time, and its contents cost no context.

```markdown
Run the check; do not read it:

    node scripts/check.mjs path/to/file
```

Write paths relative to the skill folder, with forward slashes. State clearly whether a script
should be run or read as reference.

## Step 5: Write test scenarios

Fill `evals/evals.json` with at least three scenarios: the common case, a casually phrased
request, and an edge case.

```json
{
  "skill_name": "summarizing-meetings",
  "evals": [
    {
      "id": 1,
      "prompt": "here's the transcript from today's sprint meeting, can you write up the minutes",
      "expected_output": "Minutes with decisions, action items with owners, and open questions.",
      "files": ["evals/files/sprint.txt"],
      "assertions": ["Every action item names an owner"]
    }
  ]
}
```

How to run them is covered in [testing and evaluation](04-testing-and-evaluation.md).

## Step 6: Validate

```bash
npm run validate -- skills/summarizing-meetings
```

Output comes at three levels:

| Level | Meaning | Blocks CI |
| --- | --- | --- |
| `error` | Violates the specification; the skill may fail to load or be rejected | Yes |
| `warning` | Violates a best practice | Yes, in `--strict` mode |
| `note` | Information, such as a Claude Code-only field | No |

Fix until clean, then run `npm run check` for strict validation of the whole repo plus tests.

## Step 7: Try it in an agent

```bash
npm run link
```

This creates a symlink from `~/.claude/skills/<name>` to the skill folder in the repo, so every
edit takes effect immediately. Use `npm run link -- --agents` for `~/.agents/skills`.

Open a **new session** and test two things:

1. **Automatic triggering**: type a request the way a user would, without naming the skill. The
   skill should be used.
2. **Direct invocation**: type `/summarizing-meetings`.

Also test requests that are similar but should not trigger the skill. If results are off, fix
the `description` (for triggering problems) or the instructions (for output problems), and
repeat.

Remove the symlinks with `npm run unlink` when you are done.

## Step 8: Publish

Once `npm run check` passes and the skill is proven to work:

- [Publishing to GitHub](05-publish-github.md)
- [Publishing to npm](06-publish-npm.md)

Go through the [checklist](checklist.md) first.
