# AGENTS.md

This repository is the standalone Door Hugo public site.

## Planning Rules

- Canonical plan folder: `plan/`.
- Canonical plan index: `plan/INDEX.md`.
- Before any non-trivial code, content, layout, asset, function, configuration, or workflow change, read `plan/INDEX.md`.
- If no matching plan exists, create a dated plan file under `plan/` before implementation begins.
- Plan file naming rule: `YYYY-MM-DD-HHmm-task-summary.md`, using local time and a short lowercase kebab-case summary.
- Every new or materially updated plan must be indexed in `plan/INDEX.md` in the same work session.
- When implementation starts, update the related plan status to `in_progress` and update the index status.
- When implementation finishes, update the related plan status to `review` or `completed`, record verification results, and update the index status.
- If blocked, set the plan status to `blocked`, record the blocker and owner decision needed, and update the index.
- Use bullet-list fields in plan files and indexes. Avoid markdown tables for task state so agents can patch entries safely.

## Plan File Requirements

Each plan file should include:

- `status`
- `priority`
- `createdAt`
- `updatedAt`
- `scope`
- `outOfScope`
- `tasks`
- `findings`
- `review`
- `verification`
- `nextPlans`

For each task, include:

- `id`
- `priority`
- `status`
- `summary`
- `evidence`
- `risk`
- `recommendedAction`
- `verification`

## Editor Compatibility Rules

- This site is currently a lightweight scaffold. Do not assume it is fully adapted to the latest content editor.
- For content editor, Sveltia, Admin V2, portable GUI, or lightweight editor work, inspect `H:/Github/idwebsite` before editing this repository.
- When behavior is uncertain, compare with `H:/Github/idwebsite-lvk`, which is the adapted reference site.
- Keep the public site as Hugo static output. Do not add a runtime frontend framework to public pages.
- Public pages must not depend on the editor, Admin V2, Sveltia, Hermes, or any local management runtime.
- AI-generated or imported content is draft content until a human editor approves it.
- Published pages must not include unverified facts, placeholder contacts, fake certifications, fake customers, fake cases, or unsupported performance claims.

## Site Boundaries

- Change content primarily in `content/` and `data/`.
- Change frontend structure primarily in `layouts/`.
- Keep generated output such as `public/`, `resources/`, and `.hugo_build.lock` ignored and out of commits.
- Keep runtime logs, temporary reports, editor runtime state, and management app code outside this repository unless explicitly approved.
- Do not commit secrets, `.env`, `.dev.vars`, API tokens, deploy hooks, OAuth secrets, or real credentials.

## Review Rules

Before marking a non-trivial task `review` or `completed`, record review notes in the plan covering the affected surfaces:

- Plan fit and scope boundaries.
- Source-of-truth boundaries.
- Public Hugo output.
- Editor or management workflow impact.
- Content and fact safety.
- Assets and media governance.
- Security and secrets.
- Build and validation.
- Git and workspace hygiene.

If a review finds a high-priority issue, add it to the active plan and keep or create a follow-up task in `plan/INDEX.md`.

