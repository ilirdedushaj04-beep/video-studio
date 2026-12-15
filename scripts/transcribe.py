#!/usr/bin/env python3
"""Transcribe a video to word-level timestamps for captions.
Usage: python3 scripts/transcribe.py input.mp4 out_words.json [--model small] [--lang de]
Model: a faster-whisper name (needs huggingface.co) or a local model folder."""
import argparse, json, re, os, subprocess
import numpy as np
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from faster_whisper import WhisperModel
ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--model', default='small'); ap.add_argument('--prompt', default=None, help='context words, e.g. topic/brand names'); ap.add_argument('--lang', default='de')
a = ap.parse_args()
m = WhisperModel(a.model, device='cpu', compute_type='int8')
raw = subprocess.run(['ffmpeg','-v','error','-i',a.video,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, _ = m.transcribe(audio, language=a.lang, word_timestamps=True, vad_filter=True, initial_prompt=a.prompt)
words = []
for s in segs:
    for w in s.words:
        t = w.word.strip()
        if t:
            words.append({'text': t, 'start': round(w.start, 3), 'end': round(w.end, 3),
                          'highlight': bool(re.search(r'\d', t))})
json.dump(words, open(a.out, 'w'), ensure_ascii=False, indent=1)
print(f'{len(words)} words -> {a.out}')
