# CI Notes

> **Why there is no `.github/workflows/` file in this repo:** the publishing
> token used to create this repository intentionally lacks the `workflow`
> scope, so committing a workflow file would be rejected on push. The pipeline
> below is therefore documented here rather than committed. Copy it into
> `.github/workflows/ci.yml` in an environment that allows workflows.

## What CI should run

Two independent jobs, one per package.

### `server` job

```bash
cd server
npm ci
npm run typecheck     # tsc --noEmit
npm test              # vitest run  (unit + supertest integration)
```

### `app` job

```bash
cd app
npm ci
npm run typecheck     # tsc --noEmit
npm run lint          # eslint (eslint-config-expo)
npm test              # jest
```

## Reference workflow (paste into `.github/workflows/ci.yml`)

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  server:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: server
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run typecheck
      - run: npm test

  app:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: app
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm test
```

## Locally reproduced results

All of the above were run in a headless Linux sandbox for this MVP:

| Package | typecheck | lint | tests |
| --- | --- | --- | --- |
| server | ✅ clean | n/a | ✅ 15 passed (vitest) |
| app | ✅ clean | ✅ clean | ✅ 6 passed (jest) |

A full native build (iOS/Android) is **not** part of this CI — that requires
EAS Build or a macOS/Android runner and is out of scope for the sandboxed MVP.
