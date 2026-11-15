import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
// Tests for the template's own tooling. Template-only: `npm run setup` deletes this file in a
// skill repository, where test/skills.test.mjs keeps checking the skills.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  TEMPLATE_ONLY_PATHS,
  TEMPLATE_ONLY_SCRIPTS,
  TEMPLATE_PACKAGE,
  localLinks,
  splitFrontmatter,
  validateRepo,
  validateSkill,
} from '../scripts/lib/skill.mjs';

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

test('a skill repository with template-only files or scripts fails validateRepo', () => {
  const root = mkdtempSync(join(tmpdir(), 'skill-repo-'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'my-skills', scripts: { new: 'x', check: 'y' } }));
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'AGENTS.md'), '# guide\n');
  const errors = validateRepo(root).join('\n');
  assert.match(errors, /docs, AGENTS\.md/);
  assert.match(errors, /template-only scripts: new\b/);
});

test('the template itself may keep its template-only files', () => {
  const root = mkdtempSync(join(tmpdir(), 'skill-repo-'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: TEMPLATE_PACKAGE, scripts: { new: 'x' } }));
  mkdirSync(join(root, 'docs'));
  assert.deepEqual(validateRepo(root), []);
});

test('setup renames the repository and deletes every template-only file', () => {
  const copy = join(mkdtempSync(join(tmpdir(), 'skill-setup-')), 'repo');
  cpSync(repoRoot, copy, { recursive: true, filter: (src) => !/[\\/](node_modules|\.git)$/.test(src) });
  symlinkSync(join(repoRoot, 'node_modules'), join(copy, 'node_modules'), 'dir');
  execFileSync(process.execPath, ['scripts/setup.mjs', '--name', 'my-skills', '--owner', 'someone', '--readme'], {
    cwd: copy,
    stdio: 'pipe',
  });
  for (const path of TEMPLATE_ONLY_PATHS) assert.equal(existsSync(join(copy, path)), false, path);
  assert.equal(existsSync(join(copy, '.claude')), false, 'empty .claude folder is removed');
  const pkg = JSON.parse(readFileSync(join(copy, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'my-skills');
  for (const script of TEMPLATE_ONLY_SCRIPTS) assert.equal(pkg.scripts[script], undefined, script);
  assert.deepEqual(validateRepo(copy), []);
  execFileSync(process.execPath, ['--test'], { cwd: copy, stdio: 'pipe' });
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

test('the template ships only the skill-creating skill and the authoring helper', () => {
  const found = readdirSync(join(repoRoot, 'skills'), { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.deepEqual(found.map((entry) => entry.name), ['creating-skills']);
  assert.ok(existsSync(join(repoRoot, '.claude/skills/authoring-skills/SKILL.md')));
});

describe('creating-skills scripts', () => {
  const scripts = join(repoRoot, 'skills/creating-skills/scripts');
  const run = (script, args) => spawnSync(process.execPath, [join(scripts, script), ...args], { encoding: 'utf8' });

  test('the skill passes its own validator', () => {
    const { status, stdout } = run('validate-skill.mjs', [join(repoRoot, 'skills/creating-skills')]);
    assert.equal(status, 0, stdout);
    assert.equal(stdout.trim(), 'OK');
  });

  test('init creates a skeleton that the validator flags until the TODOs are filled', () => {
    const dir = mkdtempSync(join(tmpdir(), 'skill-init-'));
    assert.equal(run('init-skill.mjs', ['demo-skill', '--dir', dir, '--full']).status, 0);
    for (const path of ['SKILL.md', 'evals/evals.json', 'references/TODO.md', 'scripts', 'assets']) {
      assert.ok(existsSync(join(dir, 'demo-skill', path)), path);
    }
    const result = run('validate-skill.mjs', [join(dir, 'demo-skill')]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /description` still contains TODO/);
    assert.equal(run('init-skill.mjs', ['demo-skill', '--dir', dir]).status, 2, 'refuses to overwrite');
  });

  test('init rejects invalid and reserved names', () => {
    const dir = mkdtempSync(join(tmpdir(), 'skill-init-'));
    assert.equal(run('init-skill.mjs', ['Bad_Name', '--dir', dir]).status, 2);
    assert.equal(run('init-skill.mjs', ['claude-helper', '--dir', dir]).status, 2);
  });

  test('the validator agrees with the repository validator on common mistakes', () => {
    const dir = join(mkdtempSync(join(tmpdir(), 'skill-bad-')), 'good-name');
    mkdirSync(dir);
    writeFileSync(join(dir, 'SKILL.md'), '---\nname: other-name\ndescription: Does things: many. Use when testing.\n---\n\nbody\n');
    assert.match(run('validate-skill.mjs', [dir]).stdout, /quote this value/);
    writeFileSync(join(dir, 'SKILL.md'), '---\nname: other-name\ndescription: I can help you with documents of many kinds.\n---\n\nSee [x](missing.md).\n');
    const { stdout } = run('validate-skill.mjs', [dir]);
    assert.match(stdout, /must equal the folder name/);
    assert.match(stdout, /missing file/);
    assert.match(stdout, /third person/);
    assert.equal(validateSkill(dir).errors.length > 0, true);
  });
});

test('the full template check script passes short lines and rejects long ones', () => {
  const script = join(repoRoot, 'templates/full/scripts/check.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'skill-check-'));
  writeFileSync(join(dir, 'ok.txt'), 'short line\n');
  writeFileSync(join(dir, 'long.txt'), `${'x'.repeat(121)}\n`);
  assert.equal(execFileSync(process.execPath, [script, join(dir, 'ok.txt')]).toString().trim(), 'OK');
  assert.throws(() => execFileSync(process.execPath, [script, join(dir, 'long.txt')], { stdio: 'pipe' }));
});
