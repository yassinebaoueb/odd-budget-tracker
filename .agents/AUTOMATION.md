# AUTOMATION.md — npm run validate, Husky, CI Explained

## The three layers of quality enforcement

```
Layer 1: Your editor   → TypeScript errors shown in real time (red squiggles)
Layer 2: Pre-commit    → Husky runs lint-staged + typecheck before every commit
Layer 3: CI            → GitHub Actions runs the full validate suite on every PR
```

A green result on Layer 1 alone is NOT sufficient. CI (Layer 3) is the final authority.

---

## npm scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "validate": "npm run lint && npm run typecheck && npm run test"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"]
  }
}
```

**`npm run validate`** is the full check — run this before every PR.

---

## Husky pre-commit hook

File: `.husky/pre-commit`

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
npx tsc --noEmit
```

This runs automatically before every `git commit`. If it fails, the commit is blocked.

**To install Husky** (one-time setup):

```bash
npx husky install
npm pkg set scripts.prepare="husky install"
```

---

## GitHub Actions CI

File: `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [develop, main]
  pull_request:
    branches: [develop, main]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run test
```

This runs on every push to `develop`/`main` and on every Pull Request. A failing CI blocks the merge.

---

## Rule

> A green terminal on your machine is not sufficient. The same checks run in CI. If CI fails, the PR does not merge — regardless of what your local terminal showed.
