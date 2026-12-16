# Routine dependency release cooldown

Routine updates can select a newly published malicious package before advisory
and package-analysis services identify it. Apply Renovate's native three-day
minimum release age for npm, PyPI and crates.io version updates in the shared
preset. Hold supported updates without a release timestamp. This reduces early
exposure; it is not a package-content scanner or a safety guarantee.

Vulnerability fixes must retain Renovate's immediate, unscheduled handling and
bypass the routine cooldown. Existing agent-skill review protections, major
update review, and single Renovate ownership remain. Preserve the explicit
CareOps development-first opt-out, including its verification requirement.

Use the pinned native validator and its age/rule engine to check effective
behavior. Keep Renovate's documented exceptions for update types without age
support and make the limits visible. No new dependency, provider, credential,
updater or mandatory human approval is introduced.
