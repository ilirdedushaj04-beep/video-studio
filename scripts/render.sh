#!/usr/bin/env bash
# Render a reel from a project JSON (props). Usage: scripts/render.sh projects/myreel.json out/myreel.mp4
set -e
cd "$(dirname "$0")/.."
npx remotion render src/index.ts Reel "$2" --props="$1" --codec=h264 --crf=18
