# Agent skill dependency updates

The shared preset currently treats every digest/pin/patch update as eligible
for automerge. Agent instructions can change materially in any of those
updates. Keep update discovery enabled, but require the consuming repository's
installation checks and independent review before promotion.

Cover native APM dependencies, submodules in agent skill/plugin directories,
the known Conductor/Ponytail tool paths, and the official Ponytail npm package.
Keep unrelated package rules, schedules and managers unchanged. Add no
mandatory human reviewer or second dependency-update owner.

Skill source updates must also remain separately reviewable when the preset
groups ordinary non-major dependencies. Clear both inherited `groupName` and
`groupSlug` in the existing skill exceptions. Preserve explicit consumer groups
for related CLI/tool declarations, including the paired APM CLI update, and
retain the ordinary dependency and GitHub Actions groups.

The integration contract and wider rollout belong to
[repository-standards' skill dependency track](https://github.com/edithatogo/repository-standards/tree/main/conductor/tracks/skill_dependency_updates_20261216).
