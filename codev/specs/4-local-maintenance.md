# Owner-requested maintenance

Allow the owner to request a narrow change to this public repository from its
default branch. Preview the patch and run repository checks first. Creating a
candidate branch requires a separate write request. A candidate cannot approve
or merge itself. Keep Renovate as the sole owner of dependency updates.

No consumer inherits a workflow through a preset. Keep the existing release
cooldown, CareOps exceptions, schedules, grouping and automerge rules intact.
The workflow must use local inference on a standard GitHub Linux runner without
a paid review service or model credential.
