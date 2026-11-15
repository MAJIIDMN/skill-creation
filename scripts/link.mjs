#!/usr/bin/env node
// Installs this repo's skills through symlinks so they can be tried without publishing.
//   npm run link                 -> ~/.claude/skills/<name>
//   npm run link -- --agents     -> ~/.agents/skills/<name> (Codex, Cursor, and other agents)
//   npm run link -- --dir <path> -> another folder
//   npm run unlink               -> removes the symlinks this command created

import { existsSync, lstatSync, mkdirSync, readlinkSync, rmSync, symlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { discoverSkills } from './lib/skill.mjs';

const { values } = parseArgs({
  options: {
    unlink: { type: 'boolean' },
    agents: { type: 'boolean' },
    dir: { type: 'string' },
  },
});

const targetDir = resolve(values.dir ?? join(homedir(), values.agents ? '.agents' : '.claude', 'skills'));
const { found } = discoverSkills('skills');
if (found.length === 0) {
  console.log('No skills in skills/.');
  process.exit(0);
}

mkdirSync(targetDir, { recursive: true });
let failed = false;

for (const skill of found) {
  const source = resolve(skill);
  const link = join(targetDir, basename(skill));
  const stat = lstatSync(link, { throwIfNoEntry: false });
  const ours = stat?.isSymbolicLink() && resolve(targetDir, readlinkSync(link)) === source;

  if (values.unlink) {
    if (ours) {
      rmSync(link);
      console.log(`unlinked  ${link}`);
    }
    continue;
  }
  if (ours) {
    console.log(`exists    ${link}`);
  } else if (stat) {
    console.error(`skipped   ${link} already exists and is not a symlink to this repo.`);
    failed = true;
  } else {
    symlinkSync(source, link, 'dir');
    console.log(`linked    ${link} -> ${source}`);
  }
}

if (!values.unlink && existsSync(targetDir)) {
  console.log('\nOpen a new agent session (or run /reload-skills in Claude Code), then try the skill.');
}
process.exit(failed ? 1 : 0);
