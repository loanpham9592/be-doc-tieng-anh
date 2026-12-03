#!/bin/zsh
# Tạo lại giọng đọc + timing + danh sách offline sau khi sửa stories/stories.src.json
cd "$(dirname "$0")"
.venv/bin/python scripts/gen_audio.py && .venv/bin/python scripts/build_sw.py
