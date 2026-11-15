# Checklist

Copy into a PR description or issue when adding or releasing a skill.

## Before sharing a skill

### Core quality

- [ ] `description` is specific and includes the keywords users type
- [ ] `description` says what the skill does and when to use it, in the third person
- [ ] `name` is kebab-case and matches the folder name
- [ ] `SKILL.md` body is under 500 lines, most important instructions first
- [ ] Extra detail lives in separate files linked directly from `SKILL.md`
- [ ] Nothing that will go stale
- [ ] Consistent terminology
- [ ] Examples are concrete, not abstract
- [ ] Workflows have clear steps and a verification step
- [ ] Nothing explains what the agent already knows

### Scripts

- [ ] Scripts handle their own errors with actionable messages
- [ ] Every constant has a stated reason
- [ ] Dependencies are listed in `SKILL.md` or `compatibility`
- [ ] It is clear whether a script is run or read
- [ ] All paths use forward slashes and are relative to the skill folder
- [ ] Critical operations have a validation step

### Testing

- [ ] `npm run check` passes with no warnings
- [ ] At least three scenarios in `evals/evals.json`
- [ ] The skill triggers on the right requests and not on similar ones
- [ ] Results with the skill are better than without it
- [ ] Tried in a new session and on the models that will be used

## Before a release

- [ ] `CHANGELOG.md` updated
- [ ] Skill table in `README.md` updated
- [ ] No secrets or personal data in the repo
- [ ] `claude plugin validate .` passes
- [ ] `npm pack --dry-run` contains only the intended files
- [ ] Version bumped with `npm version` and pushed with `git push --follow-tags`
- [ ] CI and Release workflows succeeded
- [ ] Install tested from another folder: `npx skills add USER/REPO --list`
