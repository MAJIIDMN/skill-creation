#!/usr/bin/env node
// Validates a skill folder against the Agent Skills specification and authoring best practices.
//
// Usage: node scripts/validate-skill.mjs <path-to-skill-folder>
//
// Prints "OK" when there are no errors or warnings. Otherwise lists them and exits 1.
// Exit code 2 means the script was called incorrectly. Notes are informational only.
// No dependencies: the frontmatter parser handles the YAML that skills use (scalars, quoted
// strings, folded or literal blocks, and one level of nested maps or lists).

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';

// Limits from the Agent Skills specification.
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
const MAX_COMPATIBILITY = 500;
// Recommended ceiling for the SKILL.md body; longer bodies belong in reference files.
const MAX_BODY_LINES = 500;
// Reference files longer than this need a table of contents so partial reads still orient.
const TOC_LINES = 100;
// Claude Code truncates description + when_to_use in its skill listing at this length.
const MAX_LISTING = 1536;

const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED_WORDS = ['anthropic', 'claude'];
const SPEC_FIELDS = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const CLAUDE_CODE_FIELDS = new Set([
  'when_to_use', 'argument-hint', 'arguments', 'disable-model-invocation', 'user-invocable',
  'disallowed-tools', 'model', 'effort', 'context', 'agent', 'background', 'hooks', 'paths', 'shell',
]);
const TRIGGER_HINT = /\buse (this |it )?(skill )?(when|whenever|for|if|to)\b|\bwhen (the user|working|asked)\b|\btriggers?\b/i;
const FIRST_OR_SECOND_PERSON = /\b(I can|I will|I help|you can use|helps you)\b/i;
const TOC_HEADING = /^#{1,3}\s*(contents|table of contents)\b/im;

class YamlError extends Error {}

function unquote(raw, line) {
  const value = raw.trim();
  if (value.startsWith('"')) {
    if (!/^"(?:[^"\\]|\\.)*"$/.test(value)) throw new YamlError(`line ${line}: unterminated double-quoted string`);
    return JSON.parse(value);
  }
  if (value.startsWith("'")) {
    if (!/^'(?:[^']|'')*'$/.test(value)) throw new YamlError(`line ${line}: unterminated single-quoted string`);
    return value.slice(1, -1).replaceAll("''", "'");
  }
  if (/: |^[[{*&!%@`|>]/.test(value)) {
    throw new YamlError(`line ${line}: quote this value; it contains ": " or starts with a special character`);
  }
  return value.replace(/\s+#.*$/, '');
}

function parseFrontmatter(raw) {
  const lines = raw.split(/\r?\n/);
  const data = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const number = i + 1;
    if (!line.trim() || line.trimStart().startsWith('#')) { i++; continue; }
    if (/^\t/.test(line)) throw new YamlError(`line ${number}: tabs are not allowed for indentation`);
    const match = /^([A-Za-z0-9_-]+):(?:\s+(.*))?$/.exec(line);
    if (!match) throw new YamlError(`line ${number}: expected "key: value", got "${line.trim()}"`);
    const [, key, rest = ''] = match;
    if (key in data) throw new YamlError(`line ${number}: duplicate key "${key}"`);
    i++;
    const block = /^([|>])([+-]?)\s*$/.exec(rest.trim());
    if (block) {
      const collected = [];
      while (i < lines.length && (/^\s+\S/.test(lines[i]) || !lines[i].trim())) collected.push(lines[i++]);
      const indent = Math.min(...collected.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
      const body = collected.map((l) => l.slice(indent));
      data[key] = block[1] === '>' ? body.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ').trim() : body.join('\n').trim();
    } else if (rest.trim() === '') {
      const children = [];
      while (i < lines.length && (/^\s+\S/.test(lines[i]) || !lines[i].trim())) {
        if (lines[i].trim()) children.push([i + 1, lines[i].trim()]);
        i++;
      }
      if (children.length === 0) data[key] = null;
      else if (children.every(([, c]) => c.startsWith('- '))) data[key] = children.map(([n, c]) => unquote(c.slice(2), n));
      else {
        data[key] = {};
        for (const [n, child] of children) {
          const pair = /^([A-Za-z0-9_.-]+):\s+(.*)$/.exec(child);
          if (!pair) throw new YamlError(`line ${n}: expected "key: value" inside "${key}"`);
          const value = unquote(pair[2], n);
          data[key][pair[1]] = /^"|^'/.test(pair[2].trim()) ? value : coerce(value);
        }
      }
    } else {
      const value = unquote(rest, number);
      data[key] = /^"|^'/.test(rest.trim()) ? value : coerce(value);
    }
  }
  return data;
}

// Plain YAML scalars that are not strings: they matter for metadata values.
function coerce(value) {
  if (/^(true|false)$/.test(value)) return value === 'true';
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

function stripCode(markdown) {
  return markdown.replace(/^(`{3,}|~{3,})[\s\S]*?^\1[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '');
}

function localLinks(markdown) {
  const targets = new Set();
  for (const [, target] of stripCode(markdown).matchAll(/\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) continue;
    targets.add(target.replace(/[#?].*$/, ''));
  }
  return [...targets].filter(Boolean);
}

const lineCount = (text) => text.replace(/\n+$/, '').split('\n').length;

function validate(dir) {
  const root = resolve(dir);
  const errors = [];
  const warnings = [];
  const notes = [];
  const result = { errors, warnings, notes };

  if (!existsSync(root) || !statSync(root).isDirectory()) {
    errors.push(`${dir} is not a folder.`);
    return result;
  }
  if (!readdirSync(root).includes('SKILL.md')) {
    errors.push('No SKILL.md found (the file name must be exactly SKILL.md).');
    return result;
  }

  const text = readFileSync(join(root, 'SKILL.md'), 'utf8');
  const match = /^---\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) {
    errors.push('Frontmatter must open with --- on the first line and close with ---.');
    return result;
  }
  let meta;
  try {
    meta = parseFrontmatter(match[1] ?? '');
  } catch (error) {
    errors.push(`Frontmatter YAML problem, ${error.message}.`);
    return result;
  }
  const body = text.slice(match[0].length);

  // name
  const folder = basename(root);
  if (typeof meta.name !== 'string' || !meta.name) {
    errors.push('`name` is required.');
  } else {
    if (meta.name.length > MAX_NAME) errors.push(`\`name\` has ${meta.name.length} characters; the limit is ${MAX_NAME}.`);
    if (!NAME_PATTERN.test(meta.name)) errors.push('`name` may only use lower-case letters, digits and single hyphens.');
    for (const word of RESERVED_WORDS) {
      if (meta.name.includes(word)) errors.push(`\`name\` contains the reserved word "${word}".`);
    }
    if (meta.name !== folder) errors.push(`\`name: ${meta.name}\` must equal the folder name "${folder}".`);
  }

  // description
  const description = typeof meta.description === 'string' ? meta.description.trim() : '';
  if (!description) {
    errors.push('`description` is required.');
  } else {
    if (description.length > MAX_DESCRIPTION) errors.push(`\`description\` has ${description.length} characters; the limit is ${MAX_DESCRIPTION}.`);
    if (/<[a-zA-Z/][^>]*>/.test(description)) errors.push('`description` must not contain XML or HTML tags; use [square brackets].');
    if (/\bTODO\b/.test(description)) errors.push('`description` still contains TODO.');
    if (description.length < 50) warnings.push('`description` is too short; say what the skill does and when to use it.');
    if (!TRIGGER_HINT.test(description) && !meta.when_to_use) warnings.push('`description` does not say when to use the skill ("Use when ...").');
    if (FIRST_OR_SECOND_PERSON.test(description)) warnings.push('Write `description` in the third person ("Processes ...", not "I can ...").');
    const listing = description.length + String(meta.when_to_use ?? '').length;
    if (listing > MAX_LISTING) warnings.push(`description + when_to_use has ${listing} characters; Claude Code truncates at ${MAX_LISTING}.`);
  }

  // optional fields
  if (meta.compatibility !== undefined && (typeof meta.compatibility !== 'string' || !meta.compatibility || meta.compatibility.length > MAX_COMPATIBILITY)) {
    errors.push(`\`compatibility\` must be text of 1-${MAX_COMPATIBILITY} characters.`);
  }
  if (meta.metadata !== undefined) {
    if (!meta.metadata || typeof meta.metadata !== 'object' || Array.isArray(meta.metadata)) {
      errors.push('`metadata` must be a key: value map.');
    } else {
      for (const [key, value] of Object.entries(meta.metadata)) {
        if (typeof value !== 'string') warnings.push(`\`metadata.${key}\` should be a string; wrap the value in quotes.`);
      }
    }
  }
  for (const key of Object.keys(meta)) {
    if (SPEC_FIELDS.has(key)) continue;
    if (CLAUDE_CODE_FIELDS.has(key)) notes.push(`\`${key}\` works only in Claude Code; claude.ai and API uploads reject it.`);
    else warnings.push(`Unknown frontmatter field \`${key}\`.`);
  }

  // body
  if (!body.trim()) warnings.push('The SKILL.md body is empty.');
  const bodyLines = lineCount(body);
  if (bodyLines > MAX_BODY_LINES) warnings.push(`The body has ${bodyLines} lines; move detail into references/ (limit ${MAX_BODY_LINES}).`);
  if (/\bTODO\b/.test(stripCode(body))) warnings.push('The SKILL.md body still contains TODO.');

  // links and references
  for (const target of localLinks(body)) {
    if (target.includes('\\')) { warnings.push(`Path "${target}" uses a backslash; use forward slashes.`); continue; }
    const file = resolve(root, decodeURI(target));
    if (file !== root && !file.startsWith(root + sep)) { errors.push(`Link "${target}" leaves the skill folder; a skill must be self-contained.`); continue; }
    if (!existsSync(file)) { errors.push(`Link "${target}" points to a missing file.`); continue; }
    if (!file.endsWith('.md') || !statSync(file).isFile()) continue;
    const reference = readFileSync(file, 'utf8');
    if (lineCount(reference) > TOC_LINES && !TOC_HEADING.test(reference)) {
      warnings.push(`"${target}" is over ${TOC_LINES} lines; start it with a "## Contents" list.`);
    }
    if (/\bTODO\b/.test(stripCode(reference))) warnings.push(`"${target}" still contains TODO.`);
    const nested = localLinks(reference).filter((link) => link.endsWith('.md'));
    if (nested.length > 0) warnings.push(`"${target}" links to ${nested.join(', ')}; link every reference directly from SKILL.md.`);
  }

  // evals
  const evalsFile = join(root, 'evals', 'evals.json');
  if (!existsSync(evalsFile)) {
    warnings.push('No evals/evals.json; add at least 3 test scenarios.');
  } else {
    try {
      const evals = JSON.parse(readFileSync(evalsFile, 'utf8'));
      if (evals.skill_name !== meta.name) warnings.push(`evals.json: skill_name "${evals.skill_name}" differs from the skill name.`);
      if (!Array.isArray(evals.evals) || evals.evals.length === 0) {
        errors.push('evals.json: `evals` must be a non-empty array.');
      } else {
        evals.evals.forEach((item, index) => {
          if (!item.prompt || !item.expected_output) errors.push(`evals.json: scenario ${index + 1} needs "prompt" and "expected_output".`);
          if (JSON.stringify(item).includes('TODO')) warnings.push(`evals.json: scenario ${index + 1} still contains TODO.`);
          for (const input of item.files ?? []) {
            if (!existsSync(join(root, input))) errors.push(`evals.json: file "${input}" in scenario ${index + 1} does not exist.`);
          }
        });
        if (evals.evals.length < 3) warnings.push(`evals.json has ${evals.evals.length} scenario(s); write at least 3.`);
      }
    } catch (error) {
      errors.push(`evals/evals.json is not valid JSON: ${error.message}`);
    }
  }
  return result;
}

const target = process.argv[2];
if (!target || target.startsWith('-')) {
  console.error('Usage: node scripts/validate-skill.mjs <path-to-skill-folder>');
  process.exit(2);
}

const { errors, warnings, notes } = validate(target);
for (const message of errors) console.log(`error    ${message}`);
for (const message of warnings) console.log(`warning  ${message}`);
for (const message of notes) console.log(`note     ${message}`);
if (errors.length === 0 && warnings.length === 0) {
  console.log('OK');
  process.exit(0);
}
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s). Fix them and run the check again.`);
process.exit(1);
