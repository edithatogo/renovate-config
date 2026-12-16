# Routine dependency release cooldown

- [x] Add a native behavior regression for routine, missing-timestamp, security
  and explicitly opted-out development updates; observe the unchanged baseline.
- [x] Extend the shared preset with native security release-age presets, retain
  the security bypass and preserve CareOps' existing development exception.
- [x] Run the pinned strict validator, wrapper controls and all policy tests;
  document coverage, native exceptions and the remaining receiving gate.
- [x] Receive independent root source review: no material defect in the preset,
  CareOps exception, validator wiring, README or full cooldown tests.
- [ ] Receive exact-head hosted checks and receiving-main verification.

This bounded increment uses the existing Conductor core-preset track. It does
not enable a provider, create a competing update owner or change credentials.

Local results: Renovate 44.166.0, native RE2 and Node 24.24.0; all three root
presets validate strictly, wrapper controls pass, and the candidate passes all
eight policy tests. The unchanged baseline fails two of four new cooldown tests.
Independent root source review passed. Hosted and receiving checks remain pending.
