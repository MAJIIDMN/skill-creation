#!/usr/bin/env node
// Replaces the template identity (name, owner, repo URL) in every manifest.
// Run once after creating a new repo from this template.
//   npm run setup -- --name my-skills --owner github-user --author "Full Name"

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { NAME_PATTERN } from './lib/skill.mjs';
import { render } from './lib/template.mjs';

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    owner: { type: 'string' },
    author: { type: 'string' },
    'npm-name': { type: 'string' },
    description: { type: 'string' },
    readme: { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help || !values.name || !values.owner) {
  console.log(`Usage: npm run setup -- --name <name> --owner <github-user> [options]

  --name <name>          Repo, plugin, and marketplace name (kebab-case)
  --owner <user>         GitHub user or organization that owns the repo
  --author <name>        Author name (default: same as --owner)
  --npm-name <package>   npm package name, may be scoped: @scope/name (default: --name)
  --description <text>   Short description of the skill collection
  --readme               Overwrite README.md with templates/README.tmpl.md`);
  process.exit(values.help ? 0 : 1);
}

const { name, owner } = values;
if (!NAME_PATTERN.test(name)) {
  console.error('--name must be kebab-case: lowercase letters, digits, hyphens.');
  process.exit(1);
}
if (/^(claude|anthropics?|cc-plugin)(-|$)/.test(name)) {
  console.error('--name must not start with claude-, anthropic-, or cc-plugin- (reserved for official plugins).');
  process.exit(1);
}

const author = values.author ?? owner;
const npmName = values['npm-name'] ?? name;
const repoUrl = `https://github.com/${owner}/${name}`;

function updateJson(file, update) {
  if (!existsSync(file)) return;
  const data = JSON.parse(readFileSync(file, 'utf8'));
  update(data);
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`updated     ${file}`);
}

updateJson('package.json', (pkg) => {
  pkg.name = npmName;
  pkg.version = '0.1.0';
  if (values.description) pkg.description = values.description;
  pkg.bin = { [npmName.split('/').pop()]: 'bin/install.mjs' };
  pkg.author = author;
  pkg.repository = { type: 'git', url: `git+${repoUrl}.git` };
  pkg.homepage = `${repoUrl}#readme`;
  pkg.bugs = { url: `${repoUrl}/issues` };
});

updateJson('package-lock.json', (lock) => {
  lock.name = npmName;
  lock.version = '0.1.0';
  if (lock.packages?.['']) {
    lock.packages[''].name = npmName;
    lock.packages[''].version = '0.1.0';
    lock.packages[''].bin = { [npmName.split('/').pop()]: 'bin/install.mjs' };
  }
});

updateJson('.claude-plugin/plugin.json', (plugin) => {
  plugin.name = name;
  plugin.version = '0.1.0';
  if (values.description) plugin.description = values.description;
  plugin.author = { name: author, url: `https://github.com/${owner}` };
  plugin.homepage = `${repoUrl}#readme`;
  plugin.repository = repoUrl;
});

updateJson('.claude-plugin/marketplace.json', (marketplace) => {
  marketplace.name = name;
  if (values.description) marketplace.description = values.description;
  marketplace.owner = { name: author };
  for (const entry of marketplace.plugins) {
    entry.name = name;
    if (values.description) entry.description = values.description;
  }
});

if (existsSync('LICENSE')) {
  const license = readFileSync('LICENSE', 'utf8').replace(
    /^Copyright \(c\) .*$/m,
    `Copyright (c) ${new Date().getFullYear()} ${author}`,
  );
  writeFileSync('LICENSE', license);
  console.log('updated     LICENSE');
}

if (values.readme) {
  const template = readFileSync('templates/README.tmpl.md', 'utf8');
  writeFileSync(
    'README.md',
    render(template, {
      NAME: name,
      OWNER: owner,
      NPM_NAME: npmName,
      DESCRIPTION: values.description ?? 'A collection of Agent Skills.',
    }),
  );
  console.log('overwritten README.md');
}

console.log(`
Done. Review the result with \`git diff\`, then:
  git remote set-url origin git@github.com:${owner}/${name}.git   (if the remote does not match yet)
  npm run check`);
