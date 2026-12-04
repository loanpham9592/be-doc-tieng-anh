"""Generate narration audio + per-word timings for every story page.

Usage:  .venv/bin/python scripts/gen_audio.py
Reads   stories/stories.src.json
Writes  app/audio/<story>/<voice>/pN.mp3, app/audio/feedback/<voice>/<key>.mp3
        app/stories.json  (source + word timings, consumed by the web app)
Free & commercial-OK: Kokoro-82M (Apache-2.0).
"""
import json
import os
import subprocess
import tempfile
import warnings

warnings.filterwarnings("ignore")

import numpy as np
import soundfile as sf
from kokoro import KPipeline

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "stories", "stories.src.json")
APP = os.path.join(ROOT, "app")
SR = 24000
PAD = 0.25  # seconds of silence added before speech
SPEEDS = {"slow": 0.75, "normal": 1.0, "fast": 1.25}  # relative to data["speed"]


def synth(pipe, text, voice, speed):
    """Return (audio ndarray, words[{w,s,e}]) for one text."""
    chunks = []
    words = []
    offset = PAD
    for r in pipe(text, voice=voice, speed=speed):
        audio = r.audio.numpy()
        for t in r.tokens:
            if t.start_ts is None:
                continue
            s, e = round(offset + t.start_ts, 3), round(offset + t.end_ts, 3)
            is_punct = not any(ch.isalnum() for ch in t.text)
            if is_punct and words:
                words[-1]["w"] += t.text  # glue "." "!" "," to previous word
            elif not is_punct:
                words.append({"w": t.text, "s": s, "e": e})
        chunks.append(audio)
        offset += len(audio) / SR
    audio = np.concatenate([np.zeros(int(PAD * SR), dtype=np.float32)] + chunks)
    return audio, words


def write_mp3(audio, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        sf.write(tmp.name, audio, SR)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-ac", "1", "-b:a", "64k", path],
        check=True,
    )
    os.unlink(tmp.name)


def main():
    with open(SRC, encoding="utf-8") as f:
        data = json.load(f)
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    speed = data.get("speed", 1.0)
    # reuse audio + timings of pages whose text did not change
    old = {}
    try:
        with open(os.path.join(APP, "stories.json"), encoding="utf-8") as f:
            for st in json.load(f)["stories"]:
                for i, pg in enumerate(st["pages"]):
                    old[(st["id"], i)] = pg
    except (OSError, ValueError, KeyError):
        pass

    for key in data["voices"]:
        voice = data["voices"][key]["id"]
        for fb_key in data["feedback"]:
            out = os.path.join(APP, "audio", "feedback", key, fb_key + ".mp3")
            if not os.path.exists(out):
                audio, _ = synth(pipe, data["feedback"][fb_key], voice, 0.95)
                write_mp3(audio, out)

        for story in data["stories"]:
            out = os.path.join(APP, "audio", story["id"], key, "title.mp3")
            if not os.path.exists(out):
                audio, _ = synth(pipe, story["title"], voice, speed)
                write_mp3(audio, out)
            for i, page in enumerate(story["pages"]):
                page.setdefault("timings", {})
                prev = old.get((story["id"], i))
                # one file per speed (Web Audio can't slow down without changing pitch)
                for sk, factor in SPEEDS.items():
                    suffix = "" if sk == "normal" else "_" + sk
                    path = os.path.join(APP, "audio", story["id"], key, "p%d%s.mp3" % (i + 1, suffix))
                    tkey = key + suffix
                    if prev and prev["text"] == page["text"] and tkey in prev.get("timings", {}) and os.path.exists(path):
                        page["timings"][tkey] = prev["timings"][tkey]
                        continue
                    audio, words = synth(pipe, page["text"], voice, speed * factor)
                    write_mp3(audio, path)
                    page["timings"][tkey] = words
                print(story["id"], key, i + 1, page["text"])

    with open(os.path.join(APP, "stories.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("Done -> app/stories.json")


if __name__ == "__main__":
    main()
