# Agent skill dependency updates

Review the effective result using Renovate's own matching and merge functions,
including the existing broad digest/pin/patch rule. Skills must have both
`automerge` and `platformAutomerge` disabled, while ordinary dependencies retain
their current treatment. Keep discovery enabled and add no human-only gate.

## Local verification — 16 December 2026

Base: `f142f50a93b07f27f0a56b52f2d7f81f8b891bfd`. The only open PR was
unrelated offline-security draft #9; its paths are unchanged.

Renovate 44.166.0, Node 24.24.0 and native RE2 were used. A temporary baseline
checkout of `default.json` fails two of the four policy tests: inherited
automerge remains enabled for Conductor and APM. The candidate passes all four,
covering 35 skill/version combinations, ordinary dependency controls, unrelated
consumer rules and explicit narrow consumer overrides.

```sh
bash tests/test-validate.sh
bash scripts/validate.sh
NODE_PATH="$(npm root -g)" node --test tests/test-agent-skill-policy.mjs
git diff --check
```

The exact validator is the existing 44.166.0 workflow pin. For the local run it
was installed in an isolated prefix; `PATH` and `NODE_PATH` pointed to that
installation. Its first install omitted native scripts and emitted an RE2
fallback warning. RE2 was then built and both the baseline and final tests were
run with the native engine; the final validator run has no fallback warning.
All three root JSON presets and the existing wrapper controls pass.

The root integrator independently reviewed local commit
`6feef071458467bb6ad7eceb19fe60022405fe3f` (rules, documentation, CI and native
tests), found no issues and reran the native policy tests: 4/4 pass. That exact
tree, `a190f9c1c5b1fbb063b2dffa36fb3dbdd7db7d03`, is published in
`b2942473624d498bbe1bc22c12abf6520530489f`. The follow-up only records that
review and the publication mapping in these documents and the Conductor plan.

These checks prove local policy matching and precedence, not installed provider
access, a future scheduled bot run or consumer installation. Exact-head hosted
checks remain required before merging.
