import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const TEXT_EXTENSIONS = new Set(['.md', '.json', '.mjs', '.js', '.py', '.sh', '.txt', '.yml', '.yaml']);

/** Replaces `{{KEY}}` with the matching value from `variables`. */
export function render(text, variables) {
  return text.replace(/\{\{([A-Z_]+)\}\}/g, (placeholder, key) => variables[key] ?? placeholder);
}

/**
 * Copies a template folder to `destination`, filling placeholders in text files.
 * The `.tmpl` segment is dropped from file names: `SKILL.tmpl.md` becomes `SKILL.md`.
 */
export function copyTemplate(source, destination, variables) {
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name.replace('.tmpl.', '.'));
    if (entry.isDirectory()) {
      copyTemplate(from, to, variables);
    } else if (TEXT_EXTENSIONS.has(extname(entry.name))) {
      writeFileSync(to, render(readFileSync(from, 'utf8'), variables));
    } else {
      copyFileSync(from, to);
    }
  }
}
