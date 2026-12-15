# video-studio

Reel-Editing-Setup: Remotion (Animationen), faster-whisper (Untertitel), rembg (Freistellen), ffmpeg (Schnitt).
Workflow und Stilregeln: `.claude/skills/reel-editor/SKILL.md`.

Einrichten: `npm install` und `pip install faster-whisper "rembg[cpu]" "pillow>=13,<14" opencv-python-headless numpy`
Rendern: `scripts/render.sh projects/<name>.json out/<name>.mp4`
