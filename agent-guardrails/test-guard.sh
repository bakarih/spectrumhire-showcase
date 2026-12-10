#!/usr/bin/env bash
# Feeds commands to the guard and checks which ones it blocks.
guard="$(dirname "$0")/guard-bash.sh"
failures=0

expect() {
  local want=$1 command=$2
  jq -n --arg c "$command" '{tool_input: {command: $c}}' | bash "$guard" 2>/dev/null
  local got=$?
  if [[ $got != "$want" ]]; then
    echo "FAIL: expected exit $want, got $got: $command"
    failures=$((failures + 1))
  fi
}

expect 2 'git push origin main'
expect 2 'git push --force origin HEAD:main'
expect 2 "sh -c 'git push origin main && echo done'"
expect 2 'npx --yes wrangler secret put API_KEY'
expect 0 'git push -u origin feat/main-menu'
expect 0 'git push origin docs/readme'
expect 0 'npm test'

[[ $failures == 0 ]] && echo "guard: all cases pass"
exit "$((failures > 0))"
