#!/usr/bin/env bash
# Tracks skills copied from other repos against their upstream.
#
# A copied skill declares its source in the frontmatter of its CREDITS.md:
#
#   ---
#   upstream:
#     repo: owner/name
#     path: path/to/skill/folder
#     sha: <full commit sha the copy is in sync with>
#   ---
#
# Usage:
#   scripts/upstream.sh check [skill...]   list upstream commits since each pinned sha
#   scripts/upstream.sh diff <skill>       show upstream's changes since the pinned sha
#
# check exits 0 when every skill is up to date, 1 when any is behind, 2 on errors.
# Neither command writes anything: merge upstream's changes by hand, then set sha.
# Needs the gh CLI, signed in.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILLS="$ROOT/skills"

die() { echo "upstream.sh: $*" >&2; exit 2; }

usage() { sed -n '/^# Usage:/,/^# Needs/p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }

# field <credits file> <key>: one key of the upstream block, empty if absent.
field() {
  awk -v key="$2" '
    NR == 1 && $0 != "---" { exit }
    NR > 1 && $0 == "---" { exit }
    /^upstream:/ { in_block = 1; next }
    in_block && /^[^ ]/ { in_block = 0 }
    in_block && $1 == key ":" { print $2; exit }
  ' "$1"
}

# load <skill>: sets repo, path, sha for a skill, or fails.
load() {
  local credits
  credits="$(find "$SKILLS" -mindepth 3 -maxdepth 4 -path "*/$1/CREDITS.md" | head -1)"
  [ -n "$credits" ] || die "$1: no CREDITS.md"
  repo="$(field "$credits" repo)"
  path="$(field "$credits" path)"
  sha="$(field "$credits" sha)"
  [ -n "$repo" ] && [ -n "$path" ] && [ -n "$sha" ] ||
    die "$1: CREDITS.md needs upstream repo, path and sha"
}

# tracked: every skill whose CREDITS.md has an upstream block.
tracked() {
  local credits
  find "$SKILLS" -mindepth 3 -maxdepth 4 -name CREDITS.md | sort | while read -r credits; do
    [ -n "$(field "$credits" repo)" ] && basename "$(dirname "$credits")"
  done
  return 0
}

# compare_json: GitHub's comparison of the pinned sha with the default branch.
compare_json() {
  local branch
  branch="$(gh api "repos/$repo" --jq .default_branch)" || die "$repo: repo not found"
  gh api "repos/$repo/compare/$sha...$branch" || die "$repo: can't compare $sha with $branch"
}

check() {
  local behind=0 skill json commits
  # Skill names are folder names without spaces, so word splitting is safe.
  # shellcheck disable=SC2046
  [ $# -gt 0 ] || set -- $(tracked)
  [ $# -gt 0 ] || die "no skill has an upstream block in its CREDITS.md"

  for skill in "$@"; do
    load "$skill"
    json="$(compare_json)"
    # Commits after the pin that touch the skill's folder, newest first.
    commits="$(gh api "repos/$repo/commits?path=$path&per_page=100" --jq '.[].sha' |
      grep -Fxf <(jq -r '.commits[].sha' <<<"$json") || true)"
    if [ -z "$commits" ]; then
      echo "$skill: up to date ($repo@${sha:0:7})"
      continue
    fi
    behind=1
    echo "$skill: $(wc -l <<<"$commits" | tr -d ' ') commit(s) behind $repo@${sha:0:7}"
    jq -r --arg want "$commits" '
      ($want | split("\n")) as $w
      | .commits[] | select(.sha as $s | $w | index($s))
      | "  \(.sha[0:7]) \(.commit.author.date[0:10]) \(.commit.message | split("\n")[0])"
    ' <<<"$json"
    echo "  latest: $(head -1 <<<"$commits")"
  done
  return $behind
}

diff_skill() {
  [ $# -eq 1 ] || usage
  load "$1"
  compare_json | jq -r --arg p "$path/" '
    .files[] | select(.filename | startswith($p))
    | "=== \(.filename) (\(.status))\n\(.patch // "(no patch: binary or too large)")\n"
  '
}

command -v gh >/dev/null || die "needs the gh CLI"
command -v jq >/dev/null || die "needs jq"

case "${1:-}" in
  check) shift; check "$@" ;;
  diff) shift; diff_skill "$@" ;;
  *) usage ;;
esac
