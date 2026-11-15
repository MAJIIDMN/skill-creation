---
name: {{SKILL_NAME}}
description: "{{DESCRIPTION}}"
license: MIT
compatibility: Requires Node.js 20 or later to run the bundled scripts.
metadata:
  version: "0.1.0"
---

# {{SKILL_TITLE}}

TODO: One or two sentences on the goal and what a good result looks like.

## Quick start

TODO: The shortest path for the most common request. Put the instructions that matter most here,
because agents may keep only the top of this file after a long session.

## Workflow

Copy this checklist and tick each item as it is completed:

```
- [ ] 1. Gather input
- [ ] 2. Run the check script
- [ ] 3. Fix every reported problem, then rerun the check
- [ ] 4. Produce the output
```

1. **Gather input.** TODO: What to read or ask for.
2. **Run the check script.** Execute it, do not read it:

   ```bash
   node scripts/check.mjs path/to/input.txt
   ```

3. **Fix and rerun.** Continue only when the script prints `OK`.
4. **Produce the output.** Follow the template in [assets/output-template.md](assets/output-template.md).

## Reference

- **TODO topic**: see [references/REFERENCE.md](references/REFERENCE.md). Read it only when the task involves TODO.

## Rules

- TODO: Only rules the agent would not follow on its own. Give the reason with each rule.
