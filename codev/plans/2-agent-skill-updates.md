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
