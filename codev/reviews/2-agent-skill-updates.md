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

## Grouping repair — 20 December 2026

Base: `93eb168d1bbfc13a553ef0095c9048e2258668a5`; no open shared-preset PRs
were present at the ownership check. [PR #20](https://github.com/edithatogo/renovate-config/pull/20)
introduced a general non-major group. The existing skill rules disabled
automerge but inherited that group's name and slug. The executing Renovate
45.41.4 service consequently closed the standalone native APM
[repository-standards #625](https://github.com/edithatogo/repository-standards/pull/625)
and queued Authentext in the broad group.

The repair adds only `groupName: null` and `groupSlug: null` to the three existing
skill-source exceptions. It retains their matchers and both automerge holds,
the general non-major group, the GitHub Actions group, PR limits of two and
`rebaseWhen: conflicted`. Both fields must be cleared: Renovate regenerates an
inherited slug when a later rule supplies a nonempty group name, but a null
group name does not trigger that behavior. Explicit later consumer CLI groups
therefore remain supported.

The regression resolves `config:recommended` and the security presets before
applying the complete checked-in preset with Renovate's own rule matcher. It
covers the actual Authentext and Ponytail APM source names, selected skill
submodules, the official npm package, unrelated-path and ordinary-package
controls, both grouping fields, major approval and retained churn limits.

Local execution used Node 24.24.0 and the central locked Renovate 45.38.0
installation with native RE2. `PATH` and `NODE_PATH` selected that installation.

| Check | Result |
| --- | --- |
| `node --test tests/test-agent-skill-policy.mjs`, unchanged preset | Expected failure: 5/6 pass; a Conductor digest inherits `all non-major dependencies` instead of a null group. |
| `node --test tests/test-*.mjs`, candidate | 10/10 pass, no failures or skips. |
| Independent native policy/cooldown rerun | 10/10 pass; source review found no defect. |
| `bash tests/test-validate.sh` | Pass, including empty preset and validator-failure controls. |
| `git diff --check` | Pass. |
| `bash scripts/validate.sh`, newer 45.38.0 validator | Exit 1 for the existing `dependencyDashboard: true` migration. The unchanged baseline fails for the same migration. Not a pass. |

The shared workflow still pins Renovate 44.166.0. Its exact-head hosted strict
validation remains required; this repair does not change the validator version
or the existing dashboard representation. Effective local matching does not
prove hosted updater recovery. The central owning track must receive the
repaired native source proposal and retain its actual runtime, lock, checks,
main merge and branch-cleanup evidence.
