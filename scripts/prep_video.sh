#!/usr/bin/env bash
# Normalize any source clip to 1080x1920 / 30fps / H.264 + loudness-normalized audio.
# Usage: scripts/prep_video.sh input.mov public/main.mp4
set -e
ffmpeg -y -i "$1" -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
  -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=11" "$2"
