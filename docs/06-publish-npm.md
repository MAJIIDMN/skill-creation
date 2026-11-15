# 6. Publishing to npm (Node.js)

Publishing the skill collection as an npm package adds three ways to install it:

| Method | User command | Notes |
| --- | --- | --- |
| Built-in installer | `npx PACKAGE-NAME` | `bin/install.mjs` copies the skills into the agent folder; no dependencies |
| Project dependency | `npm i -D PACKAGE-NAME` then `npx skills experimental_sync` | Skills follow the version in the project's `package.json` |
| Plugin from npm | an `npm` source in a Claude Code marketplace | For marketplace maintainers |

This step is optional. If GitHub alone is enough, skip this page.

## Package contents

The package contains only what `files` lists in `package.json`, plus `package.json`,
`README.md`, and `LICENSE`, which npm always includes:

```json
{
  "files": ["skills", "bin", ".claude-plugin"],
  "bin": { "package-name": "bin/install.mjs" }
}
```

The `skills/<name>/SKILL.md` layout inside the package is what the `skills` CLI looks for when
syncing skills from `node_modules`. Templates, tests, docs, and the helper skill in
`.claude/skills/` are not published.

Inspect the package contents before publishing:

```bash
npm pack --dry-run
```

## Step 1: Account and name

1. Create an account at [npmjs.com](https://www.npmjs.com/signup) and turn on two-factor
   authentication.
2. Sign in from the terminal:

   ```bash
   npm login
   npm whoami
   ```

3. Make sure the package name is free:

   ```bash
   npm view PACKAGE-NAME        # "404 Not Found" means it is still available
   ```

   If it is taken, use a scoped name with your npm username:

   ```bash
   npm run setup -- --name my-skills --owner github-user --npm-name @npm-user/my-skills
   ```

## Step 2: Publish for the first time

```bash
npm run check
npm publish --access public
```

`--access public` is required for scoped packages, which are private by default. The
`prepublishOnly` script runs `npm run check` again, so a package that fails validation never
gets published.

Test the result from another folder:

```bash
cd "$(mktemp -d)"
npx PACKAGE-NAME --list          # skills in the package
npx PACKAGE-NAME                 # install into ./.claude/skills
```

## Step 3: Automate later releases

The `.github/workflows/release.yml` workflow publishes to npm every time a version tag is
pushed, provided two things are set on the GitHub repo:

1. **An npm token.** On npmjs.com open **Access Tokens > Generate New Token > Granular Access
   Token** and grant *Read and write* for this package only. Store it on GitHub under
   **Settings > Secrets and variables > Actions > Secrets** as `NPM_TOKEN`.
2. **The publish switch.** On the **Variables** tab of the same page, create a variable
   `NPM_PUBLISH` with the value `true`. Without it the workflow only creates a GitHub Release.

After that, one release flow publishes to GitHub and npm together:

```bash
npm version patch
git push --follow-tags
```

The workflow publishes with `--provenance`, which links the package to the commit and workflow
that built it. This requires a public repo. For a private repo, remove `--provenance` from the
workflow.

An alternative with no long-lived token is npm *trusted publishing* (OIDC): register the repo
and the workflow file name in the package settings on npmjs.com, then remove `NODE_AUTH_TOKEN`
from the workflow. See the [npm documentation](https://docs.npmjs.com/trusted-publishers).

## How users consume the package

### Built-in installer

```bash
npx PACKAGE-NAME                     # all skills into ./.claude/skills
npx PACKAGE-NAME -g                  # into ~/.claude/skills
npx PACKAGE-NAME --agents            # into ./.agents/skills (Codex, Cursor, and others)
npx PACKAGE-NAME skill-name          # a single skill
npx PACKAGE-NAME --dir path/to/dir   # another folder
npx PACKAGE-NAME --force             # overwrite what is already installed
```

The installer copies files, so users rerun it with `--force` to update.

### As a project dependency

Suits teams that want skill versions locked alongside the code.

```bash
npm i -D PACKAGE-NAME
npx skills experimental_sync
```

Skills are linked from `node_modules` into `.agents/skills/` and the agent folders, so they
change when the package is updated. To run this automatically after every `npm install`:

```json
{
  "scripts": { "prepare": "skills experimental_sync -y" }
}
```

This command is still experimental in the `skills` CLI; check
[its documentation](https://github.com/vercel-labs/skills) for changes.

### As a Claude Code plugin source

A marketplace maintainer can point at the npm package in `marketplace.json`:

```json
{
  "name": "my-skills",
  "source": { "source": "npm", "package": "PACKAGE-NAME" }
}
```

## Deprecating or withdrawing a version

```bash
npm deprecate PACKAGE-NAME@0.2.0 "Use 0.2.1; fixes skill X"
npm unpublish PACKAGE-NAME@0.2.0     # only within 72 hours of publishing
```

A published version number can never be reused, so a fix is always a new version.

Next: [Installation and usage](07-installation-and-usage.md)
