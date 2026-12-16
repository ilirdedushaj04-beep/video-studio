#!/usr/bin/env bash
# Synthetic placeholder footage for testing the templates (no real people). Output: public/_demo/
set -e
cd "$(dirname "$0")/.."; D=public/_demo; mkdir -p $D
ffmpeg -v error -y -f lavfi -i "gradients=s=1080x1920:c0=0x4a3a2c:c1=0x1c1712:speed=0.01:d=14,fps=30" -f lavfi -i "sine=f=220:d=14" \
  -vf "drawbox=x=340:y=560:w=400:h=520:color=0xc9b8a0@0.9:t=fill,drawbox=x=240:y=1060:w=600:h=860:color=0xe8e4dc@0.95:t=fill" \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest $D/speaker.mp4
ffmpeg -v error -y -f lavfi -i "color=c=0xd8d4cc:s=1080x1920:d=8,fps=30" -f lavfi -i "sine=f=330:d=8" \
  -vf "drawbox=x=380:y=520:w=320:h=400:color=0x8a7a6a:t=fill,drawbox=x=200:y=900:w=680:h=1020:color=0xb09a7a:t=fill" \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest $D/client.mp4
python3 - <<'PY'
from PIL import Image, ImageDraw
im = Image.new('RGB', (400, 400), '#cfc6b8'); d = ImageDraw.Draw(im)
d.ellipse((130, 70, 270, 230), fill='#9b8572'); d.ellipse((60, 250, 340, 520), fill='#7a6a58'); im.save('public/_demo/avatar.jpg')
im = Image.new('RGB', (620, 1066), '#d9d6d0'); d = ImageDraw.Draw(im)
d.rectangle((0, 560, 620, 1066), fill='#3b3d44'); d.ellipse((170, 330, 470, 860), fill='#d7a98a'); d.ellipse((240, 160, 380, 320), fill='#c9967a')
im.save('public/_demo/vorher.jpg')
PY
echo "demo assets -> $D"
