# Shared Renovate configuration

Repositories extend `github>edithatogo/renovate-config`.

The preset schedules bounded weekly updates, enables vulnerability alerts and Git submodule updates, automerges low-risk digest/pin/patch changes only through pull requests and platform checks, and keeps major updates independently reviewable. Regex managers track explicitly named Typst, Typstyle and Tectonic toolchain versions in GitHub Actions; document/package versions are intentionally not treated as compiler versions.

This repository uses Conductor and pins its upstream plugin at
`.agents/plugins/conductor`. Initialize it with
`git submodule update --init --recursive`; Renovate proposes future gitlink
updates for review.

## Routine dependency cooldown

The shared preset uses Renovate's native
[`security:minimumReleaseAge` presets](https://docs.renovatebot.com/presets-security/)
for npm, PyPI and crates.io: supported version updates wait three days after
release before branch creation. A missing release timestamp keeps those updates
pending. Vulnerability fixes explicitly bypass the cooldown and retain
Renovate's immediate, unscheduled security-update handling; existing review and
required-check policies still apply.

This delay gives advisory and malware-analysis services time to identify some
newly published malicious packages. It does not inspect package contents or
prove that an older package is safe. The native presets exclude pinning,
replacement, lockfile maintenance, bump, lockfile-update and rollback operations
that cannot enforce the age check, and add a PR warning. Lockfile resolution can
also select transitive dependencies independently; use the package manager's
supported controls and dependency scans for that surface. GitHub Actions,
submodules and other datasources receive no new age requirement. See Renovate's
[release-age behavior and limits](https://docs.renovatebot.com/key-concepts/minimum-release-age/).

`careops-dev.json` remains an explicit development-first exception: extending it
after this preset removes the age wait while retaining verification and disabled
automerge. Consumers can similarly override inherited rules, so qualifying the
effective provider configuration remains part of rollout.

## Agent skill dependencies

Native APM dependencies, submodules under `.agents/plugins/` or `.agents/skills/`,
Conductor/Ponytail submodules under `.repo-tools/`, and the official
`@dietrichgebert/ponytail` npm package remain eligible for update PRs. Late package
rules turn off both Renovate and platform automerge for these dependencies,
including digest/pin/patch updates. Installation checks and independent agent
review can qualify promotion through the consumer's existing merge process;
no extra human reviewer is required.

These skill source updates stay outside the general non-major dependency group:
the exceptions clear both inherited `groupName` and `groupSlug`. Ordinary
dependencies retain the general group, and GitHub Actions retain their dedicated
group. Consumer rules can still group related CLI/tool declarations explicitly.

Renovate owns these dependency updates. Consumers that restrict
`enabledManagers` must include `git-submodules`, `apm` or `npm` for the forms they
use. Native APM is discovered from `apm.yml`/`apm.yaml`; this preset adds no custom
package manager or installer. A PR must reconcile the source revision, lock and
any locally adapted skill files, then install the pinned result in each runtime.
Separate host/plugin installations are not refreshed by merging a dependency PR.

Register skills at other submodule paths with a consumer `matchDepNames` rule.
Consumer package rules run after inherited rules and can override these defaults;
keep any automerge opt-in narrow and backed by the repository's actual checks.
The shared contract and rollout are tracked in
[repository-standards](https://github.com/edithatogo/repository-standards/tree/main/conductor/tracks/skill_dependency_updates_20261216).

## Validation

The existing workflow validates root presets in repository mode with the exact
pinned native Renovate validator and tests policy precedence using Renovate's
own rule matcher. Consumers may opt into the same read-only
workflow on configuration changes after this revision is qualified:

```yaml
jobs:
  renovate-config:
    permissions:
      contents: read
    uses: edithatogo/renovate-config/.github/workflows/validate.yml@<qualified-commit-sha>
    with:
      config-path: renovate.json
```

Pin the received commit, not a moving branch. No credentials, updater job or
automatic configuration migration are required. The caller validates an explicit
local configuration without executing consumer scripts; the native validator
does not by itself prove effective inherited preset resolution, installed
provider scope or actual first-run success. For that, use Renovate's
[reconfigure branch validation](https://docs.renovatebot.com/config-validation/)
and retain the exact provider status and job evidence. Estate acceptance remains
with edithatogo/repository-standards#2.
