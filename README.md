# Bé Đọc Tiếng Anh

Web app (PWA) truyện tiếng Anh cho bé mầm non: tranh động, giọng AI cô/thầy, chữ chạy karaoke, bé đọc và được chấm sao.
100% miễn phí, dùng thương mại được: Kokoro-82M TTS (Apache-2.0), tranh SVG tự vẽ, nhận giọng nói có sẵn của Safari.

## Cấu trúc
- `stories/stories.src.json`: nội dung truyện (sửa/thêm truyện ở đây)
- `app/scenes.js`: tranh SVG động cho từng trang (`scene` id)
- `app/app.js`: karaoke, chấm điểm, lưu sao
- `scripts/gen_audio.py`: tạo mp3 + timing từng từ cho 2 giọng

## Lệnh
- `./build.sh`: tạo lại audio sau khi sửa truyện
- `./serve.sh`: chạy thử ở http://localhost:8765
- `./deploy.sh`: đưa lên https://loanpham9592.github.io/be-doc-tieng-anh/ (tài khoản loanpham9592)

## Thêm truyện mới
1. Thêm truyện vào `stories.src.json` (mỗi trang 1–2 câu ngắn)
2. Vẽ scene mới trong `app/scenes.js`
3. `./build.sh`

## iPhone/iPad
Micro trên iOS cần HTTPS, nên phải đưa lên host miễn phí (GitHub Pages / Cloudflare Pages / Netlify),
rồi mở bằng Safari, bấm Chia sẻ → Thêm vào MH chính.
Chấm điểm cần bật: Cài đặt → Siri, và Cài đặt → Cài đặt chung → Bàn phím → Đọc chính tả.
