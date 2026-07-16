# Plan Index

Last updated: 2026-07-16

This folder records local implementation plans before code, content, layout, asset, function, configuration, or workflow changes are made.

## Active Plans

- plan: `2026-07-16-1400-contentops-site-repo-boundary.md`
  - status: `review`
  - priority: `P0`
  - scope: Site-owned Door ContentOps/Sveltia contract and framework-update isolation.
  - blockers: None.
  - verification: Boundary audit, HTTP config routing, package exclusion, and Hugo build passed.

## Completed Plans

- plan: `2026-07-14-2304-editor-compatibility-audit.md`
  - status: `completed`
  - priority: `P0`
  - scope: Door compatibility with the latest content editor workflow, including root editor wiring and Door site follow-ups.
  - currentReview: All listed P0/P1/P2 follow-ups were executed and validated locally.
  - completedFollowUps:
    - `P0-001`: Moved editor default/test ports to `5101-5105`.
    - `P0-002`: Added Door articles and media upload support to the lightweight editor workflow.
    - `P0-003`: Wired Door into Admin V2 real content read/review facade path resolution.
    - `P1-001`: Backfilled Door governance/provenance fields for collection entries.
    - `P1-002`: Aligned Door product/case templates with explicit editor fields.
    - `P1-003`: Added Door package scripts, pinned Hugo wrapper, and upload filename gate.
    - `P2-001`: Renamed non-ASCII upload assets and updated references.
  - remainingNotes:
    - Door remains `scaffold` / `build.enabled=false` in the root registry.
    - Admin V2 SVELTIA-08 e2e skips locally because the expected LVK fixture is absent.
    - Human review is needed before committing or promoting Door beyond scaffold status.

## Index Maintenance Rule

Whenever a plan under `plan/` is added, renamed, deleted, or materially updated, update this index in the same change set.

Each index entry must include:

- plan file path
- current status
- priority
- scope summary
- active blockers or high-priority follow-ups

Use bullet-list fields rather than markdown tables so agents can update entries safely.
