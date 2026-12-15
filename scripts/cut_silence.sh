#!/usr/bin/env bash
# Jump-cut: remove pauses > 0.35s (typical talking-head reel pacing).
# Usage: scripts/cut_silence.sh input.mp4 output.mp4 [noise_db=-35] [min_silence=0.35]
set -e
IN="$1"; OUT="$2"; DB="${3:--35}"; MIN="${4:-0.35}"
python3 - "$IN" "$OUT" "$DB" "$MIN" <<'PY'
import subprocess, sys, re
i, o, db, mn = sys.argv[1:5]
log = subprocess.run(['ffmpeg','-i',i,'-af',f'silencedetect=n={db}dB:d={mn}','-f','null','-'],capture_output=True,text=True).stderr
dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', log).groups()[2]) + 60*int(re.search(r'Duration: (\d+):(\d+)', log).group(2)) + 3600*int(re.search(r'Duration: (\d+)', log).group(1))
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
keep, cur, pad = [], 0.0, 0.08
for s, e in zip(st, en):
    if s - cur > 0.05: keep.append((max(0, cur - pad), s + pad))
    cur = e
if dur - cur > 0.05: keep.append((max(0, cur - pad), dur))
sel = '+'.join(f'between(t,{a:.3f},{b:.3f})' for a, b in keep)
subprocess.run(['ffmpeg','-y','-i',i,'-vf',f"select='{sel}',setpts=N/FRAME_RATE/TB",'-af',f"aselect='{sel}',asetpts=N/SR/TB",'-c:v','libx264','-crf','18','-c:a','aac',o],check=True)
print(f'kept {len(keep)} segments')
PY
