# Nguồn và giấy phép tài nguyên game

| Nhóm | Số lượng | Định dạng | Nguồn | Giấy phép |
|---|---|---|---|---|
| Hình từ vựng | 97 | WebP 256x256, nền trong | Microsoft Fluent Emoji 3D | MIT |
| Nhân vật, đồ vật, giao diện, ảnh đại diện | 39 | WebP 256x256, nền trong | Microsoft Fluent Emoji 3D | MIT |
| Nền sân bóng, vườn hồng, rừng; khung thành; biển gỗ; 5 tư thế thủ môn; 5 loại ô lưới | 15 | SVG | Tự vẽ cho dự án | Thuộc dự án |
| Hiệu ứng âm thanh | 25 | MP3 | SFX Kit by Wyzowl; plinkfx | CC0 |
| Giọng đọc từ vựng | 479 | MP3, mỗi từ một file, giọng Anh-Anh | Tạo bằng Kokoro-82M | Mô hình Apache 2.0 |
| Lời thoại nhân vật | 13 | MP3 | Tạo bằng Kokoro-82M | Mô hình Apache 2.0 |

## Việc cần làm khi phát hành

- **Fluent Emoji (MIT):** giữ file `licenses/Fluent-Emoji-MIT.txt` trong sản phẩm, hoặc thêm một dòng ở trang Giấy phép: "Fluent Emoji, Copyright (c) Microsoft Corporation, MIT License".
- **SFX Kit, plinkfx (CC0):** không bắt buộc ghi công.
- **Giọng đọc:** âm thanh do máy tạo, giọng `bf_emma` (từ vựng, Anh-Anh), `bf_isabella` (bé gái), `bm_george` (huấn luyện viên). Mô hình Kokoro-82M, Apache 2.0.

## Địa chỉ gốc và gói đã tải

- Fluent Emoji: https://github.com/microsoft/fluentui-emoji, tải qua gói npm `@lobehub/fluent-emoji-3d` 1.1.0
- SFX Kit by Wyzowl: https://wyzowl.com/sfx-kit/, tải qua gói npm `@fastmotion/sfx` 0.7.0
- plinkfx: gói npm `plinkfx` 0.3.0
- Kokoro-82M: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX, tải qua gói npm `kokoro-q8-shards` 1.0.0; bộ giọng trong gói `kokoro-js`

## Hiệu ứng âm thanh: file gốc

| File | File gốc | Bộ |
|---|---|---|
| click.mp3 | click-button-soft.flac | SFX Kit by Wyzowl |
| popup.mp3 | pop-medium-in.flac | SFX Kit by Wyzowl |
| correct.mp3 | notification-success-ding-ding.flac | SFX Kit by Wyzowl |
| wrong.mp3 | notification-failure-low.flac | SFX Kit by Wyzowl |
| time-warning.mp3 | time-countdown.flac | SFX Kit by Wyzowl |
| time-up.mp3 | time-alarm.flac | SFX Kit by Wyzowl |
| score-count.mp3 | data-countup-medium.flac | SFX Kit by Wyzowl |
| win.mp3 | victory.wav | plinkfx |
| finish.mp3 | level-complete.wav | plinkfx |
| lose.mp3 | game-over.wav | plinkfx |
| applause.mp3 | celebration-applause-small.flac | SFX Kit by Wyzowl |
| g1-kick.mp3 | kick.wav | plinkfx |
| g1-ball-fly.mp3 | whoosh-fast-medium.flac | SFX Kit by Wyzowl |
| g1-goal.mp3 | celebration-applause-big.flac | SFX Kit by Wyzowl |
| g1-saved.mp3 | impact-deep-soft.flac | SFX Kit by Wyzowl |
| g2-select.mp3 | foley-card-touch.flac | SFX Kit by Wyzowl |
| g2-match.mp3 | notification-success-sparkle.flac | SFX Kit by Wyzowl |
| g2-mismatch.mp3 | notification-failure-knock.flac | SFX Kit by Wyzowl |
| g2-clear.mp3 | appear-poof.flac | SFX Kit by Wyzowl |
| g3-step.mp3 | step-grass.wav | plinkfx |
| g3-blocked.mp3 | impact-light-soft.flac | SFX Kit by Wyzowl |
| g3-question.mp3 | notification-attention-soft.flac | SFX Kit by Wyzowl |
| g3-type.mp3 | keyboard-letter-soft.flac | SFX Kit by Wyzowl |
| g3-stone.mp3 | stone-drop.wav | plinkfx |
| g3-honey.mp3 | shimmer-medium-sparkle.flac | SFX Kit by Wyzowl |
