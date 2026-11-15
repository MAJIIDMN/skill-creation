#!/usr/bin/env node
// Creates a new skill from a template.
//   npm run new -- skill-name
//   npm run new -- skill-name --template full --description "Does X. Use when Y."
//   npm run new -- skill-name --dir .claude/skills

import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { checkName } from './lib/skill.mjs';
import { copyTemplate } from './lib/template.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const templatesDir = join(repoRoot, 'templates');
const templates = readdirSync(templatesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const { values, positionals } = parseArgs({
  options: {
    template: { type: 'string', short: 't', default: 'basic' },
    description: { type: 'string', short: 'd' },
    dir: { type: 'string', default: 'skills' },
    help: { type: 'boolean', short: 'h' },
  },
  allowPositionals: true,
});

const name = positionals[0];
if (values.help || !name) {
  console.log(`Usage: npm run new -- <skill-name> [options]

Options:
  -t, --template <name>     Template: ${templates.join(' | ')} (default: basic)
  -d, --description <text>  Value for the description field
      --dir <folder>        Destination folder (default: skills)`);
  process.exit(name ? 0 : 1);
}

const problems = checkName(name);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
if (!templates.includes(values.template)) {
  console.error(`Template "${values.template}" does not exist. Choices: ${templates.join(', ')}.`);
  process.exit(1);
}

const destination = join(values.dir, name);
if (existsSync(destination)) {
  console.error(`${destination} already exists.`);
  process.exit(1);
}

const title = name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' ');
copyTemplate(join(templatesDir, values.template), destination, {
  SKILL_NAME: name,
  SKILL_TITLE: title,
  DESCRIPTION:
    values.description ??
    'TODO: What the skill does, in third person. Use when [specific triggers, file types, or user phrases].',
});

console.log(`Skill created at ${destination}

Next steps:
  1. Fill in the description and instructions in ${join(destination, 'SKILL.md')}
  2. npm run validate -- ${destination}
  3. npm run link   (installs it into ~/.claude/skills so you can try it)`);
