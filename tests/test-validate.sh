#!/usr/bin/env bash
set -euo pipefail
# Test the wrapper's invocation contract; the native Renovate validator runs separately in CI.
root=$(cd "$(dirname "$0")/.." && pwd)
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
mkdir -p "$fixture/repo/scripts" "$fixture/bin"
cp "$root/scripts/validate.sh" "$fixture/repo/scripts/validate.sh"
printf '{}\n' > "$fixture/repo/default.json"
printf '{}\n' > "$fixture/repo/renovate.json"
export VALIDATOR_LOG="$fixture/calls"
cat > "$fixture/bin/renovate-config-validator" <<'STUB'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >> "$VALIDATOR_LOG"
[[ $# -eq 3 && $1 == --strict && $2 == --no-global && -f $3 ]] || exit 91
[[ ${FAIL_VALIDATOR:-0} == 0 ]] || exit 92
STUB
chmod +x "$fixture/bin/renovate-config-validator"
export PATH="$fixture/bin:$PATH"
bash "$fixture/repo/scripts/validate.sh"
[[ $(wc -l < "$VALIDATOR_LOG") -eq 2 ]]
if FAIL_VALIDATOR=1 bash "$fixture/repo/scripts/validate.sh"; then
  echo 'Validator failure was incorrectly accepted' >&2
  exit 1
fi
rm "$fixture/repo/default.json" "$fixture/repo/renovate.json"
if bash "$fixture/repo/scripts/validate.sh"; then
  echo 'Missing presets were incorrectly accepted' >&2
  exit 1
fi
printf '%s\n' 'Validator wrapper contract passed'
