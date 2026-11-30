import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { discoverSkills, localLinks, splitFrontmatter, validateRepo, validateSkill } from '../scripts/lib/skill.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const GOOD_DESCRIPTION =
  'Extracts tables from spreadsheets and summarizes them. Use when the user mentions xlsx or csv files.';

function makeSkill(name, { frontmatter, body = '# Title\n\nDo the thing.\n', files = {} } = {}) {
  const dir = join(mkdtempSync(join(tmpdir(), 'skill-test-')), name);
  mkdirSync(dir, { recursive: true });
  const header = frontmatter ?? `name: ${name}\ndescription: ${GOOD_DESCRIPTION}`;
  writeFileSync(join(dir, 'SKILL.md'), `---\n${header}\n---\n\n${body}`);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

test('a correct skill passes with no errors or warnings', () => {
  const result = validateSkill(makeSkill('good-skill'));
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('name must be kebab-case and match the folder name', () => {
  const result = validateSkill(makeSkill('good-skill', { frontmatter: `name: Bad_Name\ndescription: ${GOOD_DESCRIPTION}` }));
  assert.equal(result.errors.length, 2);
});

test('a name containing a reserved word is rejected', () => {
  const result = validateSkill(makeSkill('claude-helper'));
  assert.match(result.errors.join('\n'), /reserved/);
});

test('description is required, with no XML tags and no TODO', () => {
  assert.match(validateSkill(makeSkill('a-skill', { frontmatter: 'name: a-skill' })).errors.join('\n'), /description/);
  const tagged = makeSkill('b-skill', { frontmatter: `name: b-skill\ndescription: Use when <file> is given to ${'x'.repeat(50)}` });
  assert.match(validateSkill(tagged).errors.join('\n'), /XML/);
  const todo = makeSkill('c-skill', { frontmatter: 'name: c-skill\ndescription: "TODO: write this. Use when needed for testing things."' });
  assert.match(validateSkill(todo).errors.join('\n'), /TODO/);
});

test('a description with no trigger or in first person warns', () => {
  const vague = makeSkill('d-skill', { frontmatter: 'name: d-skill\ndescription: I can help you process many kinds of documents quickly and well.' });
  const warnings = validateSkill(vague).warnings.join('\n');
  assert.match(warnings, /when to use/);
  assert.match(warnings, /third person/);
});

test('frontmatter must start on the first line and be valid YAML', () => {
  const dir = makeSkill('e-skill');
  writeFileSync(join(dir, 'SKILL.md'), '\n---\nname: e-skill\n---\n');
  assert.match(validateSkill(dir).errors[0], /first line/);
  const broken = makeSkill('f-skill', { frontmatter: 'name: f-skill\ndescription: [unclosed' });
  assert.match(validateSkill(broken).errors[0], /YAML/);
});

test('Claude Code fields become notes, unknown fields become warnings', () => {
  const dir = makeSkill('g-skill', {
    frontmatter: `name: g-skill\ndescription: ${GOOD_DESCRIPTION}\ncontext: fork\nfoo: bar`,
  });
  const result = validateSkill(dir);
  assert.match(result.notes.join('\n'), /context/);
  assert.match(result.warnings.join('\n'), /foo/);
});

test('broken links and links leaving the skill folder are errors', () => {
  const dir = makeSkill('h-skill', { body: 'See [a](references/missing.md) and [b](../other/file.md).\n' });
  const errors = validateSkill(dir).errors.join('\n');
  assert.match(errors, /does not exist/);
  assert.match(errors, /outside the skill/);
});

test('links inside code blocks are ignored', () => {
  assert.deepEqual(localLinks('```\n[x](nope.md)\n```\n`[y](nope2.md)` [z](https://example.com) [ok](ref.md#part)'), ['ref.md']);
});

test('long references without a table of contents and nested references warn', () => {
  const dir = makeSkill('i-skill', {
    body: 'See [ref](references/long.md).\n',
    files: {
      'references/long.md': `# Long\n\nSee [more](deeper.md).\n${'line\n'.repeat(120)}`,
      'references/deeper.md': '# Deeper\n',
    },
  });
  const warnings = validateSkill(dir).warnings.join('\n');
  assert.match(warnings, /table of contents/);
  assert.match(warnings, /one level/);
});

test('evals.json structure is checked', () => {
  const dir = makeSkill('j-skill', { files: { 'evals/evals.json': '{"skill_name":"j-skill","evals":[{"prompt":"x"}]}' } });
  assert.match(validateSkill(dir).errors.join('\n'), /expected_output/);
});

test('splitFrontmatter accepts empty frontmatter and CRLF', () => {
  assert.equal(splitFrontmatter('---\n---\nbody').body, 'body');
  assert.equal(splitFrontmatter('---\r\nname: x\r\n---\r\nbody').raw, 'name: x');
  assert.equal(splitFrontmatter('# no frontmatter'), null);
});

test('the repo manifests agree and every bundled skill passes', () => {
  assert.deepEqual(validateRepo(repoRoot), []);
  for (const container of ['skills', '.claude/skills']) {
    for (const dir of discoverSkills(join(repoRoot, container)).found) {
      const result = validateSkill(dir);
      assert.deepEqual(result.errors, [], dir);
      assert.deepEqual(result.warnings, [], dir);
    }
  }
});

test('every template produces a skill that passes validation', () => {
  const templates = readdirSync(join(repoRoot, 'templates'), { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.ok(templates.length > 0);
  for (const { name } of templates) {
    const out = mkdtempSync(join(tmpdir(), 'skill-new-'));
    execFileSync(
      process.execPath,
      [join(repoRoot, 'scripts/new-skill.mjs'), 'sample-skill', '--template', name, '--dir', out, '--description', GOOD_DESCRIPTION],
      { cwd: repoRoot },
    );
    const result = validateSkill(join(out, 'sample-skill'));
    assert.deepEqual(result.errors, [], `template ${name}`);
  }
});

test('the example check-message script accepts and rejects messages correctly', () => {
  const script = join(repoRoot, 'skills/writing-conventional-commits/scripts/check-message.mjs');
  assert.equal(execFileSync(process.execPath, [script, 'feat(auth): add token refresh']).toString().trim(), 'OK');
  assert.throws(() => execFileSync(process.execPath, [script, 'Added stuff.'], { stdio: 'pipe' }));
});
