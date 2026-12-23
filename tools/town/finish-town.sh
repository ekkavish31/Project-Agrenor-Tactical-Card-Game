#!/bin/bash
# A town with a drawn plan (js/town3d/layouts/talchor.js), from the plan to the game: bake → plots, fences, greens and yards → nothing inside anything else.
#   bash tools/town/finish-town.sh <town[~district]> …     needs the dev server (node tools/dev-server.cjs --port 8810)
cd "$(dirname "$0")/../.." || exit 1
for t in "$@"; do P=js/town3d/layouts/plans/$t.json; W=$(mktemp -d); R=tools/buildings/fernvale-r18d
  node tools/bake-town-plans.cjs "$t" && python3 tools/town/dress-town.py "$P" "$W/1.json" | tail -2 && python3 $R/fix-overlaps.py "$W/1.json" "$W/2.json" --keep-fences | grep round &&
  { python3 $R/check-trees.py "$W/2.json" "$W/3.json" | tail -1; python3 tools/town/clear-rest.py "$W/3.json"; cp "$W/3.json" "$P"; }
  rm -rf "$W"; done
