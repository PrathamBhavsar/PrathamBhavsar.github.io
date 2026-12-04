#!/usr/bin/env bash
# Rebuild icons.svg from pixelarticons (MIT). Pass the icon names you want:
#   ./tools/build-icons.sh moon sun mail ...
set -euo pipefail
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
(cd "$tmp" && npm init -y >/dev/null && npm i pixelarticons >/dev/null 2>&1)
{
  echo '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">'
  for n in "$@"; do
    inner=$(sed -E 's/^<svg[^>]*>//; s#</svg>$##' "$tmp/node_modules/pixelarticons/svg/$n.svg" | tr -d '\n' | sed -E 's/^ +//')
    echo "<symbol id=\"i-$n\" viewBox=\"0 0 24 24\">$inner</symbol>"
  done
  echo '</svg>'
} > icons.svg
