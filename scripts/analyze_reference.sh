#!/usr/bin/env bash
# Break a reference reel (screen recording) into images to study its style: contact sheet + one frame every N s.
# Usage: scripts/analyze_reference.sh ref.mp4 outdir [every_seconds=2]
# For study only: never put other creators' footage into your own reels.
set -e
IN="$1"; OUT="$2"; N="${3:-2}"; mkdir -p "$OUT"
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$IN"
ffmpeg -v error -y -i "$IN" -vf "fps=1/$N,scale=200:-1,tile=8x4" "$OUT/sheet_%02d.jpg"
ffmpeg -v error -y -i "$IN" -vf "fps=1/$N,scale=540:-1" "$OUT/frame_%03d.jpg"
ffmpeg -v error -y -i "$IN" -vn -ac 1 -ar 16000 "$OUT/audio.wav"
echo "sheets + frames + audio.wav -> $OUT  (transcribe: python3 scripts/transcribe.py $OUT/audio.wav $OUT/words.json)"
