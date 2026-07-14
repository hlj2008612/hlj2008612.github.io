# Door Editor Compatibility Audit Plan

- status: `completed`
- priority: `P0`
- createdAt: `2026-07-14 23:04`
- updatedAt: `2026-07-14 23:36`
- taskSummary: `Audit idwebsite-door compatibility with the latest content editor workflow and record follow-up tasks.`

## Scope

- Inspect whether `H:/Github/idwebsite-door` is ready for the latest content editor workflow.
- Compare unclear behavior with `H:/Github/idwebsite-lvk`, the adapted reference site.
- Inspect relevant editor workflow files in `H:/Github/idwebsite`.
- Record findings, review notes, verification results, and prioritized follow-up tasks.
- Create a local plan mechanism for future Door work.

## Original Audit Out Of Scope

- No business code changes.
- No Hugo template changes.
- No content normalization changes.
- No editor implementation changes.
- No build, deploy, or runtime configuration changes.

## Execution Scope Added

- At `2026-07-14 23:20`, user requested execution of all tasks in today's plan.
- The follow-up implementation intentionally touched `H:/Github/idwebsite` and `H:/Github/idwebsite-door`.
- No deployment was performed.
- Door remains a static Hugo site; scaffold publication/fact-safety rules still apply.

## Review Summary

- verdict: `completed-with-validation-notes`
- blockingPriority: `none`
- codeChanged: `true`
- docsChanged: `true`
- safeNextStep: Review the uncommitted root and Door changes, then decide whether to commit both repositories together or split root editor work from Door site work.

## Findings And Follow-Up Tasks

- id: `P0-001`
  - priority: `P0`
  - status: `completed`
  - summary: `Editor default ports conflict with local Windows excluded port ranges.`
  - evidence:
    - Root portable GUI default port is `4188`.
    - Root lightweight editor default port is `4190`.
    - Root lightweight editor test port is `4198`.
    - Local Windows excluded TCP range includes `4122-4221`.
    - `npm run lightweight-editor:test` failed with `listen EACCES: permission denied 127.0.0.1:4198`.
    - Manual `--port 4190` run also failed with `listen EACCES`.
    - Later execution showed local excluded TCP ranges also include `4222-4321` and `4370-4869`, so the final default/test range moved to `5101-5105`.
  - risk: `The latest editor can fail before reaching Door-specific content or template issues.`
  - recommendedAction: `Move default editor/test ports to a known available range; implemented range is 5101-5105.`
  - completedAction: Moved lightweight editor and portable GUI default/test ports to `5101-5105`; updated launcher, portable GUI smoke, package script, server default, executable build probe, and visible URL text.
  - verification:
    - `npm run lightweight-editor:test`
    - portable GUI server dry run on the new default port
    - manual lightweight editor open check

- id: `P0-002`
  - priority: `P0`
  - status: `completed`
  - summary: `Door lightweight editor support is incomplete.`
  - evidence:
    - Lightweight editor workbench supports only `products` and `case-studies`.
    - Lightweight editor UI exposes only `products` and `case-studies`.
    - Door has product and case field templates but no article field template.
    - Root editor plan marks Daily Door Content Editor MVP as pending.
    - Root editor plan also marks media picker/upload workflow as pending.
  - risk: `Door cannot be treated as daily-use ready for all Sveltia collections, especially articles and uploaded media.`
  - recommendedAction: `Add Door article field-template support and complete media picker/upload handling before declaring latest-editor readiness.`
  - completedAction: Added Door articles field template; exposed articles in the lightweight editor; added media upload API/UI for image fields; extended Static CMS POC template generation to include articles.
  - verification:
    - lightweight editor can create/update products, case studies, and articles
    - media selection writes valid site-local paths
    - created content remains draft and review-gated by default

- id: `P0-003`
  - priority: `P0`
  - status: `completed`
  - summary: `Admin V2 real content read/review facade is LVK-only.`
  - evidence:
    - Admin V2 real facade reader maps only `idwebsite-lvk`.
    - Admin V2 real facade reviewer rejects site IDs other than `idwebsite-lvk`.
    - Door Sveltia config exists, but Door is not fully wired into this review workflow.
  - risk: `Door may appear selectable in editor configuration while real review and approval flows remain unavailable or misleading.`
  - recommendedAction: `Either wire Door into the Admin V2 real read/review facade with site isolation, or mark Door as scaffold-only in the Admin V2 workflow until ready.`
  - completedAction: Admin V2 reader/reviewer now resolve registered/runtime selected sites and the sibling `H:/Github/idwebsite-door` checkout; unknown site IDs are still rejected.
  - verification:
    - Admin V2 can list Door content intentionally
    - Admin V2 can review Door entries intentionally
    - unsupported Door actions show explicit disabled or scaffold-only messages

- id: `P1-001`
  - priority: `P1`
  - status: `completed`
  - summary: `Door content governance fields are inconsistent with the adapted LVK site.`
  - evidence:
    - Several Door content files lack consistent `sourceChannel`, `createdBy`, `reviewStatus`, `productionReady`, and `robots` fields.
    - Some older published product files are approved and production-ready while draft placeholder files have much lighter metadata.
    - LVK content has more complete governance fields and provenance markers.
  - risk: `Future editor-created content may mix poorly with older content and review filters.`
  - recommendedAction: `Backfill governance metadata after confirming which existing Door content should remain draft, approved, or scaffold placeholder.`
  - completedAction: Backfilled collection entries with consistent top-level governance/provenance fields while preserving approved vs draft placeholder state.
  - verification:
    - content metadata audit reports no missing required governance fields
    - draft and approved content render behavior is intentional

- id: `P1-002`
  - priority: `P1`
  - status: `completed`
  - summary: `Door editor fields and Hugo display templates are not fully aligned.`
  - evidence:
    - Product editor templates include fields such as `doorMaterial`, `coreMaterial`, `openingType`, `fireRating`, `acousticRating`, and `sizeRange`.
    - Door product templates primarily read `specifications` or `specs`, `applications`, and page content.
    - Case editor templates include fields such as `projectYear`, `doorTypes`, and `productsUsed` that are not clearly rendered by current Door detail templates.
  - risk: `Editors may fill fields that do not appear on the public site.`
  - recommendedAction: `Create a field-to-display matrix and either update templates or revise editor field templates to match actual output.`
  - completedAction: Product detail now derives specs from explicit Door fields when legacy specs are absent; case detail now derives facts from project year, application, door types, and products used.
  - verification:
    - product, case, and article sample entries display every required editor field or intentionally hide optional fields

- id: `P1-003`
  - priority: `P1`
  - status: `completed`
  - summary: `Door lacks LVK-style build reproducibility and local gates.`
  - evidence:
    - Door has no `package.json`.
    - Door relies on global Hugo for local checks.
    - LVK pins Hugo through its package scripts and runs additional prebuild checks.
    - Door remains `scaffold` and `build.enabled=false` in the root registry.
  - risk: `Editor and build behavior can drift across machines and root workspace modes.`
  - recommendedAction: `Add a minimal Door package script set and pinned Hugo launcher only when Door is promoted beyond scaffold status.`
  - completedAction: Added Door `package.json`, pinned Hugo 0.163.3 wrapper, and LVK-style upload filename gate scripts without adding npm dependencies.
  - verification:
    - local Door build uses the pinned Hugo version
    - scaffold/build-disabled registry state is intentionally updated or preserved

- id: `P2-001`
  - priority: `P2`
  - status: `completed`
  - summary: `Door upload assets include non-ASCII filenames.`
  - evidence:
    - Door `static/uploads/sveltia-content-desk/products` contains filenames with Chinese characters.
    - LVK uses stricter upload filename checks that reject non-ASCII filenames and references.
  - risk: `Door may fail stricter LVK-style prebuild gates if those checks are adopted.`
  - recommendedAction: `Rename uploaded assets to ASCII-safe names and update references if Door adopts the stricter upload filename policy.`
  - completedAction: Renamed existing product upload images to ASCII-safe filenames and updated all Markdown references.
  - verification:
    - upload filename check passes under the stricter LVK-style policy
    - no broken image references after rename

## Execution Results

- `P0-001`: completed in `H:/Github/idwebsite`; final editor/portable GUI ports are `5101`, `5102`, `5103`, `5104`, and `5105` for the occupied-port smoke test.
- `P0-002`: completed in `H:/Github/idwebsite`; products, case studies, and articles now share the lightweight editor/template path; media upload writes under `/uploads/sveltia-content-desk/<contentType>/`.
- `P0-003`: completed in `H:/Github/idwebsite`; Admin V2 read/review facade can resolve Door through registry/runtime/sibling checkout while still rejecting unknown site IDs.
- `P1-001`: completed in `H:/Github/idwebsite-door`; collection entries now carry consistent top-level governance fields.
- `P1-002`: completed in `H:/Github/idwebsite-door`; product/case templates render the new editor fields when present.
- `P1-003`: completed in `H:/Github/idwebsite-door`; package scripts and pinned Hugo wrapper are present.
- `P2-001`: completed in `H:/Github/idwebsite-door`; upload filenames and references pass the LVK-style ASCII gate.

## Checks Run During Execution

- check: `npm run cms-poc:template:test`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run lightweight-editor:test`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`
  - note: `Uses http://127.0.0.1:5102`

- check: `npm run lightweight-editor:browser`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`
  - note: `Uses http://127.0.0.1:5103`

- check: `npx --no-install tsx tools/test-cms-poc-fixture.ts`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run portable:gui:smoke`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run admin-v2:sveltia-08-ops-review:e2e`
  - workspace: `H:/Github/idwebsite`
  - result: `warning`
  - note: `Skipped because the expected LVK article fixture is absent in this local checkout.`

- check: `Admin V2 Door reader direct import`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`
  - note: `Listed 11 Door products, read the Door article, and rejected unknown siteId.`

- check: `Admin V2 Door reviewer dry-run direct import`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`
  - note: `Dry-run approve did not update frontmatter; warnings are expected for non-Sveltia-source entries.`

- check: `npm run typecheck`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run sveltia:upload-filenames`
  - workspace: `H:/Github/idwebsite-door`
  - result: `passed`

- check: `npm run hugo:version`
  - workspace: `H:/Github/idwebsite-door`
  - result: `passed`
  - note: `Hugo Extended 0.163.3`

- check: `npm run build`
  - workspace: `H:/Github/idwebsite-door`
  - result: `passed`
  - note: `Build includes the upload filename prebuild gate.`

## Checks Already Run During Audit

- check: `npm run sveltia:config:check`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run sveltia:taxonomies:check`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run portable:gui:contract:test`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run sveltia-35:test`
  - workspace: `H:/Github/idwebsite`
  - result: `passed`

- check: `npm run lightweight-editor:test`
  - workspace: `H:/Github/idwebsite`
  - result: `error`
  - reason: `Port 4198 is blocked by local Windows excluded TCP port range.`

- check: `npm run sveltia-27:test`
  - workspace: `H:/Github/idwebsite`
  - result: `error`
  - reason: `Test expects a nested idwebsite-lvk folder under the root workspace, but LVK is a sibling repository in this environment.`

- check: `npm run sveltia-29:test`
  - workspace: `H:/Github/idwebsite`
  - result: `error`
  - reason: `Test expects a nested idwebsite-lvk folder under the root workspace, but LVK is a sibling repository in this environment.`

- check: `hugo config`
  - workspace: `H:/Github/idwebsite-door`
  - result: `passed`

## Review Notes

- Plan fit and scope boundaries:
  - The current work is documentation and planning only.
  - Door remains a scaffold until explicit promotion work is planned.

- Source-of-truth boundaries:
  - No generated output should be edited as source.
  - Root Sveltia registry still flows from `H:/Github/idwebsite/independent-sites.yaml`.
  - Door public site source remains this repository.

- Public Hugo output:
  - Door Hugo config is valid.
  - Door does not yet have LVK-level review/SEO guards.
  - Public pages should remain static Hugo output.

- Editor and management workflow impact:
  - Sveltia config exists for Door and passes scaffold checks.
  - Latest lightweight editor daily-use workflow is not complete for Door.
  - Admin V2 real content review path is not Door-ready.

- Content and fact safety:
  - Existing Door content governance is mixed.
  - Do not publish scaffold placeholder content without human approval.

- Assets and media governance:
  - Non-ASCII upload filenames are a future compatibility risk if stricter LVK checks are adopted.
  - Media upload workflow is not complete in lightweight editor.

- Security and secrets:
  - No secrets were found or modified during this planning step.

- Build and validation:
  - Sveltia config and taxonomy checks pass.
  - Lightweight editor test is blocked by local port policy.
  - Some root tests assume a different nested workspace layout.

- Git and workspace hygiene:
  - Door worktree was clean before this planning update.
  - No business source files are intentionally changed by this plan task.

## Remaining Follow-Ups

- Door still remains `scaffold` / `build.enabled=false` in `H:/Github/idwebsite/independent-sites.yaml`; this was intentionally preserved.
- Admin V2 SVELTIA-08 e2e still depends on an LVK fixture path that is absent in this local checkout.
- Root function names still include `Lvk2` for compatibility even though the implementation now resolves Door by siteId.
- Human review is still needed before committing or promoting Door beyond scaffold status.
