# Shared Renovate configuration

Repositories extend `github>edithatogo/renovate-config`.

The preset schedules bounded weekly updates, enables vulnerability alerts and Git submodule updates, automerges low-risk digest/pin/patch changes only through pull requests and platform checks, and keeps major updates independently reviewable. Regex managers track explicitly named Typst, Typstyle and Tectonic toolchain versions in GitHub Actions; document/package versions are intentionally not treated as compiler versions.

This repository uses Conductor and pins its upstream plugin at
`.agents/plugins/conductor`. Initialize it with
`git submodule update --init --recursive`; Renovate proposes future gitlink
updates for review.

## Validation

The existing workflow validates root presets in repository mode with the exact
pinned native Renovate validator. Consumers may opt into the same read-only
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
