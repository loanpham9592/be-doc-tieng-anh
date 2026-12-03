#!/bin/zsh
# Đưa thư mục app/ lên GitHub Pages (nhánh gh-pages) bằng tài khoản loanpham9592
cd "$(dirname "$0")"

gh auth switch -u loanpham9592 >/dev/null
.venv/bin/python scripts/build_sw.py && git add -A app && (git diff --cached --quiet || git commit -q -m "Build $(date +%Y%m%d-%H%M)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>") && \
git push -q -u origin main && \
git push -q -f origin "$(git subtree split --prefix app main)":refs/heads/gh-pages && \
echo "Đã đưa lên: https://loanpham9592.github.io/be-doc-tieng-anh/"
gh auth switch -u loanpt >/dev/null
