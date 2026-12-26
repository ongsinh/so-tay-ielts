# Nguồn và giấy phép tài nguyên Game 5, 6, 8

| Nhóm | Số lượng | Định dạng | Nguồn | Giấy phép |
|---|---|---|---|---|
| Nền, nhân vật, đồ vật, nút bấm của ba game | 31 | SVG | Tự vẽ cho dự án | Thuộc dự án |
| Biển gỗ (từ Game 1, 2, 3) | 1 | SVG | Tự vẽ cho dự án | Thuộc dự án |
| Hình trang trí mới: khỉ 3D, gà con nở, chuối, cọ, bướm, cầu vồng, bàn tay | 7 | WebP 256x256 | Microsoft Fluent Emoji 3D | MIT |
| Biểu tượng giao diện, ảnh đại diện (từ Game 1, 2, 3) | 23 | WebP 256x256 | Microsoft Fluent Emoji 3D | MIT |
| Hình từ vựng (từ Game 1, 2, 3) | 97 | WebP 256x256 | Microsoft Fluent Emoji 3D | MIT |
| Hiệu ứng âm thanh riêng của ba game | 16 | MP3 | SFX Kit by Wyzowl | CC0 |
| Hiệu ứng âm thanh chung (từ Game 1, 2, 3) | 11 | MP3 | SFX Kit by Wyzowl; plinkfx | CC0 |
| Giọng đọc câu G5 | 410 | MP3, giọng Anh-Anh | Tạo bằng Kokoro-82M | Mô hình Apache 2.0 |
| Giọng đọc từ vựng (từ Game 1, 2, 3) | 479 | MP3, giọng Anh-Anh | Tạo bằng Kokoro-82M | Mô hình Apache 2.0 |
| Lời thoại nhân vật | 14 | MP3 | Tạo bằng Kokoro-82M | Mô hình Apache 2.0 |

## Việc cần làm khi phát hành

- **Fluent Emoji (MIT):** giữ file `licenses/Fluent-Emoji-MIT.txt` trong sản phẩm, hoặc thêm dòng "Fluent Emoji, Copyright (c) Microsoft Corporation, MIT License" ở trang Giấy phép.
- **SFX Kit, plinkfx (CC0):** không bắt buộc ghi công.
- **Giọng đọc:** do máy tạo. Câu G5 và từ vựng: `bf_emma`; cô bé: `bf_isabella`; khỉ: `bm_fable`; vịt con: `bf_lily`.

## Địa chỉ gốc và gói đã tải

- Fluent Emoji: https://github.com/microsoft/fluentui-emoji, gói npm `@lobehub/fluent-emoji-3d` 1.1.0
- SFX Kit by Wyzowl: https://wyzowl.com/sfx-kit/, gói npm `@fastmotion/sfx` 0.7.0
- plinkfx: gói npm `plinkfx` 0.3.0
- Kokoro-82M: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX, gói npm `kokoro-q8-shards` 1.0.0; bộ giọng trong gói `kokoro-js`

## Hiệu ứng riêng: file gốc trong SFX Kit

| File | File gốc |
|---|---|
| g5-pick.mp3 | foley-paper-touch.flac |
| g5-place.mp3 | writing-pen-tick.flac |
| g5-return.mp3 | foley-paper-slide.flac |
| g5-chalk.mp3 | writing-chalk-write.flac |
| g5-correct.mp3 | writing-chalk-tick.flac |
| g6-belt.mp3 | mechanical-ratchet-light.flac |
| g6-hang.mp3 | foley-wood-touch.flac |
| g6-match.mp3 | notification-success-bubble.flac |
| g6-mismatch.mp3 | move-spring.flac |
| g6-warning.mp3 | notification-alert-soft.flac |
| g6-new.mp3 | pop-medium-bubble.flac |
| g8-select.mp3 | pop-small-in.flac |
| g8-return.mp3 | pop-small-out.flac |
| g8-remove.mp3 | appear-poof.flac |
| g8-join.mp3 | transform-shrink.flac |
| g8-hatch.mp3 | props-box-open.flac |

Âm lượng đã chỉnh cho đều và chuyển sang MP3.
