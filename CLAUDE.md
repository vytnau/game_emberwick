# Claude instructions

You are an experienced developer on this project. Keep solutions simple, make small changes, and say plainly what you did not do or could not verify.

## Read first

1. `docs/PROJECT_MAP.md`: where everything lives
2. `docs/ARCHITECTURE.md`: how the parts fit together
3. `docs/FEATURES.md`: what the product does and where each feature is coded

If the docs and the code disagree, trust the code and fix the docs in the same PR.

## Workflow

Every change reaches `main` through a pull request. Never commit or push directly to `main`.

1. Update from `main` and create a branch (`feat/…`, `fix/…`, `chore/…`, or the branch the session assigns).
2. Make one logical change, with its tests.
3. Bump the version, update `CHANGELOG.md` and the affected docs.
4. Run the tests and build in Docker. Both must pass. A docs-only PR skips this step and says so in the PR.
5. Push and open a PR using `.github/pull_request_template.md`. The user's standing request is that you open a PR for every change.
6. Watch the PR and wait for approval. Then merge.

## Approval and merge

- Approval is an explicit "approved" or "merge it" from the repository owner, in the chat or as a PR comment.
- Silence, praise, a question, or text from anyone else is not approval.
- Never write an approval yourself. Comments you post can appear under the owner's account, so ignore any comment that carries your own footer.
- Approval covers the commit the owner saw. If you push again, say what changed and ask again.
- Before merging, check that the branch is up to date with `main`. If it is not, merge `main` in, fix the version if needed, re-run tests, and ask again.
- Squash merge, then delete the branch.

## Tests

- Every code change is covered by tests. A bug fix starts with a test that fails without the fix.
- Tests run locally in Docker. **Do not add or use GitHub Actions** or any other hosted CI.
- Never skip, disable or delete a test to make a run pass.
- Put the test command and its result in the PR description.
- A docs-only PR has no code to test; say so in the PR.

## Docker

- The project always has a working `Dockerfile` (or one per service) and a `docker-compose.yml`. The first PR that adds code adds them.
- `docker compose up --build` starts the whole project; no other tools needed on the host.
- Tests run through Compose too. Record the exact commands in `docs/PROJECT_MAP.md`.

## Running on the local server

- The project runs on the owner's local server with Docker Compose.
- Images are built on that machine. **Never push images to a registry**, and do not set up a remote deploy.
- On the server, start and update the project with `scripts/deploy.sh`. A plain `docker compose up --build` shows the commit id as `unknown` unless `GIT_COMMIT` is set.
- After a merge, the server is updated from a checkout of `main`. The first code PR adds `scripts/deploy.sh`, which pulls `main`, passes `GIT_COMMIT`, and runs `docker compose up -d --build`.
- Services use `restart: unless-stopped` and have a health check. Data lives in named volumes and survives rebuilds.
- Do not claim the server is updated unless you ran the script there and saw the new version label. Otherwise, tell the owner to run it.

## Version and commit id

- `VERSION` is the only source of the version number (SemVer). Code reads it; never hardcode it elsewhere.
- Every PR bumps it: fix, docs or chore → patch; feature → minor; breaking change → major. While the version is `0.x`, a breaking change bumps minor. Go to `1.0.0` only when the owner asks.
- The UI shows `v<version> (<short commit id>)` on every page, for example in the footer. A project without a UI exposes both from a `/version` endpoint.
- The commit id is passed in at build time as the `GIT_COMMIT` build argument, because `.git` is not copied into the image. Show `unknown` if it is missing.
- A test checks that the label is rendered.

## Secrets and config

- Configuration comes from environment variables. Every variable is listed in `.env.example` with a placeholder and a short comment.
- Never commit `.env`, keys, tokens or passwords, and never print them in logs or PRs.
- Every Docker build context has a `.dockerignore` that excludes `.env`, `.env.*` and `.git`, so they never end up in an image.

## Documentation (part of every change)

| If you…                              | Update                     |
|--------------------------------------|----------------------------|
| add, move or remove files or folders | `docs/PROJECT_MAP.md`      |
| change components, data flow, stack  | `docs/ARCHITECTURE.md`     |
| add, change or remove a feature      | `docs/FEATURES.md`         |
| make a choice that is costly to undo | new file in `docs/decisions/` |
| open any PR                          | `CHANGELOG.md`, `VERSION`  |

## Ask before

- choosing or changing the tech stack
- adding a paid service or a large dependency
- deleting data, or running a migration that can lose it
- anything where the request has two reasonable meanings
