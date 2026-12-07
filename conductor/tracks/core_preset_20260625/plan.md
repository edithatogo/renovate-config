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
