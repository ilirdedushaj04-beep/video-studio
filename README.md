# video-studio

Reel-Editing-Setup: Remotion (Animationen), faster-whisper (Untertitel), rembg (Freistellen), ffmpeg (Schnitt).
Zwei Looks: **classic** (Infografik, gelb/grün/rot) und **premium** (Testimonial, Gold, Serif-Zitate, Kunden-Clips im Rahmen).
Workflow und Stilregeln: `.claude/skills/reel-editor/SKILL.md`.

Einrichten: `npm install` und `pip install faster-whisper "rembg[cpu]" "pillow>=13,<14" opencv-python-headless numpy`
Rendern: `scripts/render.sh projects/<name>.json out/<name>.mp4`
Test des Premium-Looks: `scripts/make_demo_assets.sh && scripts/render.sh projects/demo_premium.json out/demo_premium.mp4`
Referenz-Reel analysieren: `scripts/analyze_reference.sh ref.mp4 /tmp/ref`
