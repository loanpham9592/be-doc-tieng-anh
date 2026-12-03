#!/bin/zsh
# Đưa thư mục app/ lên GitHub Pages (nhánh gh-pages) bằng tài khoản loanpham9592
cd "$(dirname "$0")"

gh auth switch -u loanpham9592 >/dev/null
git push -q -u origin main && \
git push -q -f origin "$(git subtree split --prefix app main)":refs/heads/gh-pages && \
echo "Đã đưa lên: https://loanpham9592.github.io/be-doc-tieng-anh/"
gh auth switch -u loanpt >/dev/null
