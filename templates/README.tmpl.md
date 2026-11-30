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
npm run new -- skill-name     # create a new skill
npm run check                 # validation + tests
npm run link                  # install locally to try it
```

Full guides are in the [docs/](docs/) folder.

## License

MIT
