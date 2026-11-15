# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[SemVer](https://semver.org/).

## [Unreleased]

### Added

- Published skill `creating-skills`: guides any agent through creating any skill, with
  `init-skill.mjs` (scaffold) and `validate-skill.mjs` (dependency-free validator).

- `npm run setup` deletes the template-only files, and `npm run check` fails in a skill
  repository that still contains them.

## [0.1.0]

### Added

- Skill templates `basic` and `full`.
- Tooling: `new`, `validate`, `link`, `setup`, and version sync.
- `npx` installer in `bin/install.mjs`.
- Helper skill `authoring-skills` for this repo.
- Claude Code plugin and marketplace manifests.
- CI and Release workflows.
- Full guides in `docs/`.
