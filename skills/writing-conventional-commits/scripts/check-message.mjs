#!/usr/bin/env node
// Checks a commit message against the Conventional Commits format.
//
// Usage:
//   node scripts/check-message.mjs "feat(auth): add token refresh"
//   node scripts/check-message.mjs --file .git/COMMIT_EDITMSG
//
// Prints "OK" and exits 0 when the message passes; otherwise lists every problem and exits 1.

import { existsSync, readFileSync } from 'node:fs';

const TYPES = ['feat', 'fix', 'perf', 'docs', 'refactor', 'test', 'build', 'ci', 'style', 'chore', 'revert'];

// 72 keeps the subject readable in `git log --oneline` and in hosting UIs that truncate titles.
const MAX_SUBJECT_LENGTH = 72;

const args = process.argv.slice(2);
let message;
if (args[0] === '--file') {
  if (!args[1] || !existsSync(args[1])) {
    console.error(`File not found: ${args[1] ?? '(none given)'}.`);
    process.exit(2);
  }
  message = readFileSync(args[1], 'utf8');
} else {
  message = args.join(' ');
}
if (!message.trim()) {
  console.error('Usage: node scripts/check-message.mjs "<commit message>" | --file <path>');
  process.exit(2);
}

// Drop the comment lines git adds to the commit template.
const lines = message
  .split('\n')
  .filter((line) => !line.startsWith('#'))
  .map((line) => line.trimEnd());
const header = lines[0] ?? '';
const problems = [];

const match = /^(?<type>[a-z]+)(?:\((?<scope>[^)]*)\))?(?<breaking>!)?: (?<subject>.+)$/.exec(header);
if (!match) {
  problems.push(
    `Header "${header}" does not match "type(scope): subject". Valid types: ${TYPES.join(', ')}.`,
  );
} else {
  const { type, scope, subject } = match.groups;
  if (!TYPES.includes(type)) {
    problems.push(`Unknown type "${type}". Valid types: ${TYPES.join(', ')}.`);
  }
  if (scope !== undefined && !/^[a-z0-9][a-z0-9/_-]*$/.test(scope)) {
    problems.push(`Scope "${scope}" must be lower case letters, digits, "-", "_" or "/".`);
  }
  if (/^[A-Z]/.test(subject)) {
    problems.push('Subject must start with a lower case letter.');
  }
  if (subject.endsWith('.')) {
    problems.push('Subject must not end with a period.');
  }
}
if (header.length > MAX_SUBJECT_LENGTH) {
  problems.push(`Header has ${header.length} characters; the limit is ${MAX_SUBJECT_LENGTH}.`);
}
if (lines.length > 1 && lines[1] !== '') {
  problems.push('Leave line 2 blank between the header and the body.');
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('OK');
