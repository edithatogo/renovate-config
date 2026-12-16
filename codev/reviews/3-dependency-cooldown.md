# Routine dependency release cooldown

Review native effective behavior for a one-day and four-day release, and for a
missing timestamp. Security fixes must bypass the cooldown and weekly schedule;
agent-skill fixes must still have both automerge switches disabled. Existing
CareOps development updates must remain immediate and verification-gated.

Base: `d6373592f0428b03a46df1d0b72ea60428cc3bcb`.

## Local verification — 16 December 2026

The unchanged baseline failed two of the four new native policy tests: it had
no three-day routine-update age and no native exception warnings. Existing
security and CareOps behavior passed before the change. The candidate passes
all eight tests, including the existing four agent-skill protections.

The tests resolve the built-in presets with Renovate's resolver, merge native
defaults, apply its package-rule matcher and evaluate its minimum-release-age
function. They cover npm, PyPI and crate patch/minor/major candidates; fresh,
mature and missing timestamps; native unsupported update types; security
`force` precedence; unrelated Actions/submodule datasources; and the explicit
CareOps development override. Security tests exercise the configuration contract,
not a live provider alert fetch.

```sh
bash tests/test-validate.sh
bash scripts/validate.sh
NODE_PATH="$(npm root -g)" node --test tests/test-*.mjs
git diff --check
```

The exact existing workflow validator, Renovate 44.166.0, was installed in an
isolated temporary prefix and used with Node 24.24.0. `PATH` and `NODE_PATH`
pointed to that prefix for local execution. The first RE2 build ran out of
workspace space; moving only this temporary installation to `/tmp` allowed the
build to finish. The final strict validation and all eight tests ran with native
RE2, without a fallback warning. All three root JSON presets, existing wrapper
controls and `git diff --check` pass. No repository dependency was added.

The built-in presets preserve native unsupported-update exceptions rather than
applying a global age that could indefinitely block updates without timestamps.
CareOps' existing global zero-day policy alone would lose to the inherited
package rules, so its existing late wildcard rule explicitly removes that wait.
The security override is explicit while the remaining native alert defaults
retain immediate, unscheduled handling. Existing skill review rules are intact.

The root integrator independently reviewed the default preset, CareOps
exception, validator wiring, README and full cooldown tests and found no
material defect. This was source review; no independent test rerun is claimed.

Exact-head hosted checks and receiving-main verification remain pending. These
local results do not prove installed provider scope, an actual scheduled bot
run, transitive package safety or consumer acceptance.
