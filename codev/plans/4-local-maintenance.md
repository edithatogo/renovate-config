# Validate the local maintenance caller

1. Pin the reusable workflow and its tooling to the same reviewed commit.
2. Limit dispatch to the owner on the public default branch. Default to a
   preview and require explicit consent to publish a fresh candidate.
3. Run the existing validator wrapper tests and parse all three root JSON
   files before and after editing. Keep the strict Renovate validator and
   native policy tests in their existing CI job.
4. Inspect a hosted documentation preview, the changed files and the check
   results before enabling a write for a real task. Submit the candidate
   through normal PR review. To roll back, revert the caller change.
