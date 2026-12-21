#!/usr/bin/env bash
# Step 6: 2x PNGs of every chart, each SVG opened on its own at its exact size: <name>.png (light) and <name>.dark.png.
# Run from the lab root: bash src/06-png.sh
set -euo pipefail
export AGENT_BROWSER_SESSION="semlab-charts-$$"
started=0
for mode in light dark; do
  for f in charts/*.svg; do
    id=$(basename "$f" .svg)
    read -r w h < <(sed -n 's/.*viewBox="0 0 \([0-9]*\) \([0-9]*\)".*/\1 \2/p' "$f" | head -1)
    if [ $started = 0 ]; then agent-browser open "file://$PWD/$f" >/dev/null; started=1; fi
    agent-browser set media "$mode" >/dev/null
    agent-browser set viewport "$w" "$h" 2 >/dev/null
    agent-browser open "file://$PWD/$f" >/dev/null
    sleep 0.5
    out="charts/$id.png"; [ "$mode" = dark ] && out="charts/$id.dark.png"
    agent-browser screenshot "$out" >/dev/null
    echo "$out ${w}x${h} @2x"
  done
done
agent-browser close >/dev/null
