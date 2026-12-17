#!/usr/bin/env bash
# Tests zp's rename and remove on a temporary projects file. Usage: ./test.sh
set -euo pipefail

ZP="$(cd "$(dirname "$0")" && pwd)/zp"
T="$(mktemp -d)"
trap 'rm -rf "$T"' EXIT
export ZP_PROJECTS="$T/link.json"
ln -s list.json "$ZP_PROJECTS"

# two entries share a folder, so matching by path alone would hit the wrong one
reset() { echo '[{"name":"One","rootPath":"/x"},{"name":"Two","rootPath":"/x"},{"name":"Three","rootPath":"/y"}]' > "$T/list.json"; }
row() { "$ZP" --list | grep "^$1 " | cut -f3; }
check() { # title expected_names
  local got; got="$(jq -r 'map(.name) | join(",")' "$T/list.json")"
  [ "$got" = "$2" ] && [ -L "$ZP_PROJECTS" ] || { echo "FAIL $1: got $got, want $2"; exit 1; }
  echo "ok   $1"
}

reset; "$ZP" --rename "$(row Two)" <<< "New name"; check "rename" "One,New name,Three"
reset; "$ZP" --rename "$(row Two)" <<< "";         check "empty rename keeps the name" "One,Two,Three"
reset; "$ZP" --remove "$(row Two)" <<< "y";        check "remove" "One,Three"
reset; "$ZP" --remove "$(row Two)" <<< "n";        check "remove declined" "One,Two,Three"

reset; two="$(row Two)"
jq reverse "$T/list.json" > "$T/new"; cp "$T/new" "$T/list.json"
"$ZP" --remove "$two" <<< "y"; check "remove after the list was reordered" "Three,One"
"$ZP" --remove "$two" <<< $'y\n'; check "remove an entry that is gone" "Three,One"
