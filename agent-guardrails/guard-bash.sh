#!/usr/bin/env bash
# Pre-tool-use guard for agent shell commands. It catches forms that
# prefix-matching deny rules miss, such as sh -c '...' or npx --yes wrangler ...
#
# Exit 2 blocks the call and shows stderr to the agent. Exit 0 leaves the
# decision to the normal permission flow.

input=$(cat)
command=$(jq -r '.tool_input.command // empty' <<<"$input" 2>/dev/null)
[[ -z "$command" ]] && exit 0

block() {
  echo "Blocked by guard-bash.sh: $1" >&2
  exit 2
}

if [[ "$command" =~ wrangler[[:space:]].*secret[[:space:]]+(put|bulk) ]]; then
  block "secrets are set by the owner, not by an agent."
fi

if [[ "$command" =~ git[[:space:]].*push[[:space:]].*([[:space:]]|:)(refs/heads/)?main([[:space:]]|[\;\&\|]|$) ]]; then
  block "pushing to main deploys production; open a pull request instead."
fi

exit 0
