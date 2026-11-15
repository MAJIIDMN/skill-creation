# {{NAME}}

{{DESCRIPTION}}

## Skills

| Skill | Purpose |
| --- | --- |
| `skill-name` | One-sentence summary |

## Installation

Any agent that supports Agent Skills (Claude Code, Codex, Cursor, and others):

```bash
npx skills add {{OWNER}}/{{NAME}}
```

Claude Code as a plugin (type inside a session, Claude Code 2.1.275+):

```
/plugin install {{NAME}} --marketplace {{OWNER}}/{{NAME}}
```

Through npm:

```bash
npx {{NPM_NAME}}        # into the current project's .claude/skills
npx {{NPM_NAME}} -g     # into ~/.claude/skills
```

## Development

```bash
npm install
npm run check                 # validation + tests
```

Each skill is a folder in `skills/` with a `SKILL.md`. Scaffold new skills in the
[skill-creation](https://github.com/MAJIIDMN/skill-creation) template (`npm run new`), then
copy only the finished skill folder here.

## License

MIT
