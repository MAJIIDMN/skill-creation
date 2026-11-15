# Contributing

## Setup

```bash
git clone git@github.com:MAJIIDMN/skill-creation.git
cd skill-creation
npm install
```

## Adding or changing a skill

1. Create a branch: `git switch -c feat/skill-name`.
2. Scaffold a new skill with `npm run new -- skill-name`, or edit an existing one.
3. Follow the [best practices](docs/03-best-practices.md) and add at least three scenarios to
   `evals/evals.json`.
4. Run `npm run check` until it passes with no warnings.
5. Try the skill in a new agent session (`npm run link`).
6. Commit in the Conventional Commits format, e.g. `feat: add skill-name skill`.
7. Open a pull request and fill in the [checklist](docs/checklist.md).

## Changing the tooling

Changes to `scripts/` or `bin/` come with tests in `test/`. Run `npm test`.

## Releasing

Maintainers only:

```bash
npm version patch|minor|major
git push --follow-tags
```

Details are in [Publishing to GitHub](docs/05-publish-github.md).
