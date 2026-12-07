#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
shopt -s nullglob
presets=(./*.json)
if (( ${#presets[@]} == 0 )); then
  echo 'No Renovate preset JSON files found' >&2
  exit 1
fi
for preset in "${presets[@]}"; do
  printf 'Validating %s\n' "$preset"
  renovate-config-validator --strict --no-global "$preset"
done
