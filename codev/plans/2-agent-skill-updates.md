# Agent skill dependency updates

- [x] Exercise actual Renovate rule matching against inherited digest/pin/patch
  defaults, skill dependencies and ordinary dependencies; retain the failing
  baseline before adding rules.
- [x] Add narrow late overrides to the existing default preset.
- [x] Run strict native configuration validation and the rule-regression check
  in the existing workflow; document consumer overrides and installation limits.
- [x] Receive independent root review of the source published as
  `b2942473624d498bbe1bc22c12abf6520530489f`:
  no findings; native policy tests independently rerun, 4/4 pass.
- [ ] Receive exact-head hosted checks before merging.

No production updater, credential or host plugin installation is introduced.

Local results: Renovate 44.166.0 with native RE2, Node 24.24.0; baseline 2/4
policy tests fail and candidate 4/4 pass. All three root JSON files pass strict
repository-mode validation. Validator wrapper controls and `git diff --check`
pass. See the review for commands and the remaining receiving gate.

## 20 December 2026 — inherited grouping repair

- [x] Reproduce the shared non-major group swallowing skill sources using the
  resolved preset and native Renovate package-rule matching.
- [x] Clear both group fields in the existing three source-hold rules; retain
  automerge holds and the general non-major/GitHub Actions groups.
- [x] Verify representative skill paths, both actual APM pilot sources,
  ordinary dependency controls, major approval and unchanged churn limits.
- [x] Receive independent source review and a separate native rerun: 10/10
  policy and cooldown tests pass with Renovate 45.38.0/native RE2.
- [ ] Publish one focused repair PR and pass its unchanged 44.166.0 validator gate.
- [ ] Receive exact-head hosted checks and the repaired consumer proposal.

The unchanged preset fails the new grouping assertion (5/6 skill-policy tests
pass); the six-field repair passes all 10 native policy/cooldown tests. Wrapper
controls and diff checks pass. Local strict validation with newer Renovate
45.38.0 exits 1 for the existing `dependencyDashboard: true` schema migration
on both the unchanged baseline and candidate; it is not recorded as a pass.
The pinned hosted 44.166.0 validator remains the receiving gate.

The root integration owns the actual paired APM CLI/tool-constraint composition
and native source-update reception in repository-standards.
