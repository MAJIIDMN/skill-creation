#!/usr/bin/env node
// Scaffolds a new skill folder with a SKILL.md skeleton and evals/evals.json.
//
// Usage:
//   node scripts/init-skill.mjs <name> [--dir <parent-folder>] [--full] [--description "<text>"]
//
// --dir defaults to the current folder. --full also creates references/, scripts/ and assets/.
// The skeleton contains TODO markers; validate-skill.mjs reports them until they are replaced.
// Exit codes: 0 created, 2 usage error or the folder already exists.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// From the Agent Skills specification.
const MAX_NAME_LENGTH = 64;
// claude.ai and the Skills API reject names containing these words.
const RESERVED_WORDS = ['claude', 'anthropic'];

function fail(message) {
  console.error(message);
  console.error('Usage: node scripts/init-skill.mjs <name> [--dir <parent-folder>] [--full] [--description "<text>"]');
  process.exit(2);
}

let parsed;
try {
  parsed = parseArgs({
    options: { dir: { type: 'string', default: '.' }, full: { type: 'boolean' }, description: { type: 'string' } },
    allowPositionals: true,
  });
} catch (error) {
  fail(error.message);
}
const { values, positionals } = parsed;
const name = positionals[0];

if (!name) fail('Missing the skill name.');
if (!NAME_PATTERN.test(name) || name.length > MAX_NAME_LENGTH) {
  fail(`"${name}" is not a valid name: use lower-case letters, digits and single hyphens, at most ${MAX_NAME_LENGTH} characters (e.g. processing-invoices).`);
}
const reserved = RESERVED_WORDS.find((word) => name.includes(word));
if (reserved) fail(`"${name}" contains the reserved word "${reserved}"; choose another name.`);

const root = resolve(values.dir, name);
if (existsSync(root)) fail(`${root} already exists; choose another name or edit the existing skill.`);

const title = name
  .split('-')
  .map((word, index) => (index === 0 ? word[0].toUpperCase() + word.slice(1) : word))
  .join(' ');
const description = (values.description ?? 'TODO: what the skill does. Use when TODO: the requests and keywords that should trigger it.').replaceAll('"', '\\"');

const referenceLine = values.full
  ? '\n## Reference\n\n- **TODO topic**: see [references/TODO.md](references/TODO.md). Read it only when TODO.\n'
  : '';

const skill = `---
name: ${name}
description: "${description}"
---

# ${title}

TODO: One or two sentences on the goal and what a good result looks like.

## Workflow

1. TODO: The first step of the most common request, with exact commands for fragile steps.
2. TODO: Check the result (run a script or a test) and fix problems before continuing.
3. TODO: Produce the output.

## Rules

- TODO: Only rules the agent would not follow on its own, each with its reason.
${referenceLine}`;

const evals = {
  skill_name: name,
  evals: [
    {
      id: 1,
      prompt: 'TODO: a realistic request for the most common case, phrased the way a user types it',
      expected_output: 'TODO: what a successful result looks like',
      assertions: ['TODO: a specific statement about the output that can be checked as pass or fail'],
    },
    {
      id: 2,
      prompt: 'TODO: the same kind of task, phrased casually and with less detail',
      expected_output: 'TODO',
      assertions: ['TODO'],
    },
    {
      id: 3,
      prompt: 'TODO: an edge case, such as bad input or an ambiguous request',
      expected_output: 'TODO',
      assertions: ['TODO'],
    },
  ],
};

mkdirSync(join(root, 'evals'), { recursive: true });
writeFileSync(join(root, 'SKILL.md'), skill);
writeFileSync(join(root, 'evals', 'evals.json'), `${JSON.stringify(evals, null, 2)}\n`);
const created = ['SKILL.md', 'evals/evals.json'];

if (values.full) {
  for (const folder of ['references', 'scripts', 'assets']) mkdirSync(join(root, folder));
  writeFileSync(join(root, 'references', 'TODO.md'), '# TODO topic\n\nTODO: detail that only some requests need.\n');
  created.push('references/TODO.md', 'scripts/', 'assets/');
}

console.log(`Created ${root}`);
for (const file of created) console.log(`  ${file}`);
console.log('Replace every TODO, then run: node scripts/validate-skill.mjs ' + root);
