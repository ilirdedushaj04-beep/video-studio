#!/usr/bin/env python3
"""Remove the background from images (food photos, products) -> transparent PNG.
Usage: python3 scripts/cutout.py in1.jpg [in2.jpg ...] --out public/assets"""
import argparse, os
from rembg import remove, new_session
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('inputs', nargs='+'); ap.add_argument('--out', default='public/assets')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
sess = new_session('u2net')
for p in a.inputs:
    img = remove(Image.open(p).convert('RGBA'), session=sess)
    img = img.crop(img.getbbox())
    o = os.path.join(a.out, os.path.splitext(os.path.basename(p))[0] + '.png'); img.save(o); print('->', o)
