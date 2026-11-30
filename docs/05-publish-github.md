# 5. Publishing to GitHub

Once the repo is on GitHub, others can install the skills right away with
`npx skills add USER/REPO` or as a Claude Code plugin. There is no separate registration.

## Prerequisites

- A GitHub account and Git installed.
- Authentication to GitHub through one of the following.

**SSH** (recommended):

```bash
ssh-keygen -t ed25519 -C "you@example.com"     # skip if you already have a key
cat ~/.ssh/id_ed25519.pub                       # paste into GitHub > Settings > SSH and GPG keys
ssh -T git@github.com                           # should answer "Hi USER!"
```

**GitHub CLI**:

```bash
gh auth login
```

Set your Git identity if you have not yet:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

## Step 1: Create the repo on GitHub

Pick one.

**A. Use this template for a new collection.** On the template repo page, click **Use this
template > Create a new repository**, then clone the result. To show that button on your own
repo, enable **Settings > General > Template repository**.

**B. A new repo from a local folder.**

```bash
# With the GitHub CLI: creates the repo, adds the remote, and pushes in one go
gh repo create USER/REPO --public --source=. --remote=origin --push

# Without the GitHub CLI: create an empty repo at https://github.com/new (no README), then
git init -b main
git remote add origin git@github.com:USER/REPO.git
```

Check the remote:

```bash
git remote -v
```

## Step 2: Check before committing

```bash
npm run check
claude plugin validate .        # if Claude Code is installed
git status
```

Make sure no secrets (tokens, `.env`) are included. `node_modules/` and `*-workspace/` folders
are already excluded by `.gitignore`.

## Step 3: Commit and push

```bash
git add .
git commit -m "feat: add summarizing-meetings skill"
git push -u origin main
```

Use the Conventional Commits format (`feat:`, `fix:`, `docs:`) so automatic release notes stay
tidy. The example skill `writing-conventional-commits` in this repo can help.

After the push, the **CI** workflow (`.github/workflows/ci.yml`) runs automatically: strict
validation, tests, and a package contents check. See the result in the **Actions** tab.

## Step 4: Versioned releases

Versions follow [SemVer](https://semver.org/).

| Change | Bump | Example |
| --- | --- | --- |
| Fixes to instructions or scripts that keep the expected behavior | `patch` | 0.1.0 → 0.1.1 |
| A new skill or new capability | `minor` | 0.1.0 → 0.2.0 |
| A skill removed or renamed, or an incompatible behavior change | `major` | 0.2.0 → 1.0.0 |

```bash
# 1. Record the changes in CHANGELOG.md, then commit
git add CHANGELOG.md && git commit -m "docs: update changelog"

# 2. Bump the version: updates package.json and plugin.json, creates a commit and tag vX.Y.Z
npm version minor

# 3. Push the commit together with the tag
git push --follow-tags
```

A `v*` tag triggers the **Release** workflow (`.github/workflows/release.yml`), which runs the
checks, verifies the tag matches the version in `package.json`, and creates a GitHub Release
with generated notes. npm publishing in the same workflow is optional; see
[Publishing to npm](06-publish-npm.md).

The version in `plugin.json` matters to Claude Code plugin users: they receive an update only
when its value changes. So always bump with `npm version` rather than editing by hand.

## Step 5: Confirm it installs

Test from another folder, the way a user would:

```bash
# Show the discovered skills without installing
npx skills add USER/REPO --list

# Install
npx skills add USER/REPO

# Claude Code plugin
claude plugin marketplace add USER/REPO
claude plugin install NAME@NAME
```

`NAME@NAME` is the plugin name and marketplace name from `.claude-plugin/`; `npm run setup`
sets both to the repo name.

## Step 6: Make it discoverable

- Fill in the repo description and add the topics `agent-skills`, `claude-code`,
  `claude-skills` on the repo page (the gear icon in the **About** section).
- Put a skill table and install commands in `README.md`.
- Skills installed through `npx skills add` appear on [skills.sh](https://skills.sh) from
  install data, with no sign-up needed.
- To offer the plugin to Anthropic's official directory, see the
  [submission guide](https://code.claude.com/docs/en/plugins/publish.md).

## Private repos

Every channel still works for a private repo as long as the installer has access:
`npx skills add` and `claude plugin marketplace add` use the Git, SSH, or GitHub CLI
credentials already on the machine. This suits internal team skills.

## Updating a published skill

```bash
# edit the skill, then
npm run check
git add . && git commit -m "fix(summarizing-meetings): handle transcripts without speaker names"
npm version patch
git push --follow-tags
```

Users update with `npx skills update` or `claude plugin update NAME@NAME`.

Next: [Publishing to npm](06-publish-npm.md)
