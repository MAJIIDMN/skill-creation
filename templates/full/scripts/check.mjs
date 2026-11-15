#!/usr/bin/env node
// Example check script for the {{SKILL_NAME}} skill. Replace the rule below with a real one.
//
// Usage: node scripts/check.mjs <file>
// Prints "OK" and exits 0 when the file passes; otherwise lists every problem and exits 1.
// Uses only the Node.js standard library so it runs without an install step.

import { existsSync, readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/check.mjs <file>');
  process.exit(2);
}
if (!existsSync(file)) {
  console.error(`File not found: ${file}. Pass the path to the file to check.`);
  process.exit(2);
}

// Lines longer than this are hard to review in a diff.
const MAX_LINE_LENGTH = 120;

const problems = [];
readFileSync(file, 'utf8')
  .split('\n')
  .forEach((line, index) => {
    if (line.length > MAX_LINE_LENGTH) {
      problems.push(`Line ${index + 1} has ${line.length} characters; the limit is ${MAX_LINE_LENGTH}.`);
    }
  });

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('OK');
