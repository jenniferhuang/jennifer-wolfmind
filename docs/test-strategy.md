# Test Strategy

## Goals

WolfMind uses tests as delivery gates, not as after-the-fact cleanup. The goal is to make every commit demonstrably safe enough to merge or deploy.

## Automated Checks

| Check | Scope |
| --- | --- |
| `api:test` | Rules engine, role assignment, game completion, role visibility, persistence |
| `web:typecheck` | TypeScript contract between UI and API shape |
| `web:test` | UI helper behavior and room-link parsing |
| `web:build` | Production Vite build |
| `compose:config` | Local and deploy Docker Compose syntax |
| `web:e2e:fullstack` | Playwright browser flow against local API/Web services |
| `image:build-check` | Kaniko image build validation for merge requests |
| `image:publish` | Default-branch image publish |
| `pages:build` | Merge-request validation for docs site |
| `pages` | Default-branch docs publication |
| `deploy` | Manual protected deployment of the published image tag |

## Local Validation Command

```bash
bash scripts/ci-check.sh
```

This runs the API tests, frontend typecheck/tests/build, Compose validation, and docs build. For the full browser loop, start the local API and web preview, then run:

```bash
cd web
WOLFMIND_E2E_API_BASE_URL=http://localhost:8080 PLAYWRIGHT_BASE_URL=http://localhost:4173 npm run test:e2e:fullstack
```

## Deployment Verification

After deployment:

```bash
bash scripts/monitor-service.sh
```

The monitor script checks the protected Docker runtime and confirms the public app endpoint responds.

## Testable Commit Practice

Changes are grouped so each commit can be explained and validated independently:

- Feature or system behavior commits include relevant unit tests.
- End-to-end game-loop changes include the full-stack Playwright flow.
- CI/deploy commits include Compose validation and pipeline monitoring.
- Docs-site commits include a Pages build.
- Deployment commits are followed by service health checks.
