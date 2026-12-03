#!/bin/zsh
# Chạy thử trên Mac: mở Safari/Chrome vào http://localhost:8765
cd "$(dirname "$0")/app" && python3 -m http.server 8765
