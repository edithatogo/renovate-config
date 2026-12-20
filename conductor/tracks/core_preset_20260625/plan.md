# Implementation Plan - Core Renovate Preset

## Phase 1: Environment & Validation Setup [checkpoint: e51057f]

- [x] Task: Configure Renovate Schema Validation Check [e60694b]
    - [x] Create validation test suite/script to run renovate-config-validator on preset files
    - [x] Implement and integrate validator task check in CI/local scripts
    - [x] Conductor - User Manual Verification 'Phase 1: Environment & Validation Setup' (Protocol in workflow.md)

## Phase 2: Preset Implementation

- [~] Task: Create default.json with Core Policies
    - [x] Create test rules or schema requirements for default.json preset
    - [x] Implement default.json with config:recommended and initial category blocks (Pinning, Replacement, Blacklist)
    - [x] Run validation script to ensure default.json passes schema verification
    - [ ] Conductor - User Manual Verification 'Phase 2: Preset Implementation' (Protocol in workflow.md)

## 7 December 2026 — repository-level validator maintenance

Refs edithatogo/repository-standards#2; no preset policy or automerge changes.

- [~] Repair native validation of named presets: use strict repository-level `--no-global`; fail closed if no preset exists. Local wrapper regression red (exit 91 before fix), green after fix, including propagation of validator failure and empty preset set.
- [~] Expose the existing pinned validation job as a read-only reusable workflow. Accept only standard explicit local JSON/JSON5 config paths, reject missing/non-local/symlink paths, stage config alone in an isolated directory. Seven synthetic consumer-step cases passed with a stub; native validator and hosted workflow execution pending.
- [ ] Verify exact-head native hosted checks and an actual pinned consumer invocation. Verify hosted `renovate/reconfigure` status or actual run for inherited preset resolution; CLI validation alone is not effective-provider acceptance.
- [ ] Reconcile StepSecurity #14 separately: its competing Dependabot addition cannot be integrated as-is and its overlapping validator hunk must be reviewed against the receiving version. Preserve independently warranted hardening.

Pinned native toolchain unchanged. Local npm DNS unavailable; no full native validation, git-note attachment, provider activation, consumer rollout, or manual phase verification claimed.

## 16 December 2026 — agent skill update policy

The owner authorized implementation of the recommendations in
[the central skill-dependency track](https://github.com/edithatogo/repository-standards/tree/main/conductor/tracks/skill_dependency_updates_20261216).
The [bounded specification](../../../codev/specs/2-agent-skill-updates.md),
[plan](../../../codev/plans/2-agent-skill-updates.md) and
[review](../../../codev/reviews/2-agent-skill-updates.md) own this preset increment.

- [x] Protect agent skill dependency updates from inherited digest/pin/patch
  automerge using native Renovate rules and a native rule-matching regression.
- [x] Verify strict native validation and effective rule precedence locally:
  Renovate 44.166.0 with native RE2; all three presets and 4/4 policy tests pass;
  the unchanged baseline fails 2/4 policy tests.
- [x] Receive independent root review of the source published as
  `b2942473624d498bbe1bc22c12abf6520530489f`:
  no findings and independent native policy rerun, 4/4 pass.
- [ ] Receive exact-head hosted checks before merging.

Existing programme and consumer acceptance remain separate. This increment
requires no additional human reviewer; independent agent review and receiving
repository checks apply.

## 16 December 2026 — routine dependency cooldown

The owner authorized the bounded security/community increment through
repository-standards F03. The [specification](../../../codev/specs/3-dependency-cooldown.md),
[plan](../../../codev/plans/3-dependency-cooldown.md) and
[review](../../../codev/reviews/3-dependency-cooldown.md) track this preset change.

- [x] Add native npm/PyPI/crate three-day release-age presets, preserve immediate
  vulnerability fixes, agent-skill review and the explicit CareOps opt-out.
- [x] Observe the unchanged baseline failing 2/4 new native behavior tests; the
  candidate passes 4/4, including missing timestamps and supported exceptions.
- [x] Complete strict native validation of all three presets, wrapper controls,
  all eight policy tests and diff checks with Renovate 44.166.0/native RE2.
- [x] Receive independent root source review: no material defect.
- [ ] Receive exact-head hosted checks and receiving-main verification.

No provider, credential or second dependency-update owner is added. Receiving
these preset changes does not certify malware-free packages or complete estate
rollout; existing F03 runtime, receiving and native-alert closure gates remain.

## 20 December 2026 — preserve separate skill update proposals

The non-major grouping introduced by [PR #20](https://github.com/edithatogo/renovate-config/pull/20)
caused Renovate to close the standalone native APM candidate
[repository-standards #625](https://github.com/edithatogo/repository-standards/pull/625)
and queue it in the general dependency group. The existing skill rules retained
their automerge holds but inherited the new group name and slug.

- [x] Reproduce inherited grouping with native rule matching; cover both actual
  pilot sources, selected skill submodules and the official Ponytail package.
- [x] Clear both grouping fields in the existing source-hold rules, preserving
  ordinary dependency grouping, GitHub Actions grouping and consumer CLI groups.
- [x] Run native regression and wrapper controls and receive independent source
  review: unchanged preset fails the grouping test; candidate and independent
  rerun pass all 10 native policy/cooldown tests with 45.38.0/native RE2.
- [ ] Publish the focused repair PR and pass the unchanged hosted 44.166.0 gate.
- [ ] Receive exact-head hosted checks and verify the repaired consumer proposal.

The local strict 45.38.0 validator exits 1 on the existing
`dependencyDashboard: true` migration in both baseline and candidate. This
newer-version check is not a pass and does not replace the pinned receiving gate.

This is a follow-through repair of the existing agent-skill policy. The central
skill-dependency track owns consumer reception and the first native bot update.
