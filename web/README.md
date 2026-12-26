# Sổ Tay IELTS

Next.js 16 + Neon Postgres, chạy trên Vercel: https://so-tay-ielts.vercel.app

## Chạy trên máy

```bash
npm install
npx vercel env pull .env.local   # lấy DATABASE_URL
npm run db:migrate               # tạo bảng (chạy lại được)
npm run db:seed                  # nạp video, câu hỏi, từ điển
npm run dev
```

`.env.local` trỏ vào cùng database với bản thật: dữ liệu tạo khi chạy trên máy sẽ xuất hiện trên web.

| Lệnh | Việc |
|---|---|
| `npm test` / `npm run typecheck` | Kiểm thử, kiểm kiểu |
| `npm run db:admin -- <email>` | Cấp quyền quản trị cho tài khoản đã đăng ký |
| `npx vercel deploy --prod` | Đưa lên bản thật |

## Biến môi trường

| Tên | Bắt buộc | Dùng cho |
|---|---|---|
| `DATABASE_URL` | Có | Neon Postgres |
| `CRON_SECRET` | Có (bản thật) | Cron 00:05 mỗi ngày xoá video người dùng quá 30 ngày |
| `GEMINI_API_KEY` | Cần để tự bóc tách | Dán link YouTube → nghe, chia câu, dịch, xếp trình độ, soạn câu hỏi. Tạo khoá tại https://aistudio.google.com/apikey. Thiếu khoá thì người học phải dán phụ đề |
| `GEMINI_MODEL` | Không | Model nghe chính, mặc định `gemini-3.8-flash`; quá tải hoặc hết hạn mức thì tự chuyển sang 3.6 Flash rồi 3.5 Flash-Lite. Gói miễn phí: 3.8 Flash chỉ 20 yêu cầu/ngày, mỗi 3 phút video tốn 1 yêu cầu |
| `AI_DAILY_VIDEOS` | Không | Trần số lần tự bóc tách mỗi ngày của cả web, mặc định 60 (mỗi người 8 lần, tính cả lần lỗi) |
| `ANTHROPIC_API_KEY` | Không | Nếu có, Claude thay Gemini ở phần dịch phụ đề đã dán và soạn câu hỏi |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Cần để nhắc học | Cặp khoá thông báo đẩy, tạo bằng `npx web-push generate-vapid-keys`. Đổi khoá thì mọi thiết bị phải bật nhắc lại |
| `AI_DAILY_VOCAB` | Không | Trần lượt AI từ vựng mỗi ngày của cả web, mặc định 150 (mỗi người: 5 lần tạo bộ từ, 15 lần chấm câu) |

Bật tự bóc tách trên bản thật: `npx vercel env add GEMINI_API_KEY production` rồi `npx vercel deploy --prod`.

## Nội dung

Video thư viện nằm ở `db/content/`. Từ điển: Wiktionary tiếng Việt (CC BY-SA). Phụ đề thuộc về chủ kênh; cần xin phép hoặc kiểm giấy phép trước khi dùng thương mại.

## Module Ngữ pháp

Trang `/ngu-phap` (học viên) và `/quan-tri/ngu-phap` (quản trị). Nội dung gốc là văn bản thuần ở `db/content/grammar/`:

| Tệp | Nội dung |
|---|---|
| `theory-*.txt` | 25 chủ điểm, 108 điểm kiến thức |
| `items-*.txt` | Câu hỏi ngữ pháp, mỗi dòng một câu |
| `vocab-*.txt` | Từ vựng 28 chủ đề; bài luyện từ vựng được sinh từ đây |
| `units.txt` | Thứ tự 70 bài học |

Sửa tệp rồi chạy `npx tsx scripts/check-grammar.ts` để kiểm tra và `npm run db:seed:grammar` để nạp. Lệnh nạp chạy lại được: giữ tiến độ người học, không ghi đè câu đã sửa trên trang quản trị.

Toàn bộ câu hỏi và lý thuyết là tự soạn. Không chép nội dung sách Destination vào kho này khi chưa có giấy phép; câu nhập từ nguồn khác phải ghi `license` và `source`.

### Quản lý tài khoản (`/quan-tri/tai-khoan`)
Tìm, tạo, khoá, xoá tài khoản, đổi vai trò, đặt lại mật khẩu, đăng xuất mọi thiết bị, và bật/tắt đăng ký mới (`app_settings.signup_open`, mặc định mở). Quản trị không thao tác được trên chính mình và web luôn còn ít nhất một quản trị viên.

## Module Từ vựng

Trang `/tu-vung` (học viên) và `/quan-tri/tu-vung` (quản trị). Mỗi người có một kho từ (`saved_words`) và một lịch ôn chung cho từ lưu ở Video, Từ điển, Bộ từ, Ngữ pháp, nhập tệp và AI. Quy tắc lịch ôn, chấm điểm, đọc tệp nằm ở `src/lib/vocab/core.ts`.

| Phần | Vị trí |
|---|---|
| Từ theo chủ đề IELTS và học thuật (tự soạn) | `db/content/vocab/*.txt`, mỗi dòng một từ |
| Nạp vào database | `npm run db:seed:vocab`, chạy lại được, không ghi đè từ và bộ đã sửa ở trang quản trị |
| Nhắc học | Cron mỗi giờ từ 6 đến 22 giờ gọi `/api/cron/remind/{giờ}`; trình duyệt nhận qua `public/sw.js` |

Từ người học xoá được dọn hẳn sau 1 ngày, nhật ký ôn sau 90 ngày (cron 00:05). Ảnh và đoạn văn gửi cho AI không được lưu.

## Module Game Destination (`/game`)

Sáu game ôn từ vựng, ngữ pháp, trật tự câu và chính tả theo 41 chặng của Destination B1, B2, C1 & C2 (nghiệp vụ: `ba-game-destination/BA_Module_Game_Destination.md` cho G1, G2, G3 và `ba-game-5-6-8/BA_Module_Game_5_6_8_Destination.md` cho G5, G6, G8). Mỗi chặng tối đa 600 điểm.

- **Thủ môn bắt bóng** (`/game/<chặng>/thu-mon`): 10 câu trắc nghiệm (5 từ vựng, 5 ngữ pháp), phím A–D hoặc 1–4.
- **Chọn cặp tương ứng** (`/game/<chặng>/ghep-cap`): 20 ô, sai 3 lần liên tiếp thì thua.
- **Giúp Gấu lấy mật** (`/game/<chặng>/gau-mat`): bản đồ 8x8 ngẫu nhiên trong 20 bản đồ, 10 câu (3 điền chữ cái, 2 gõ từ, 2 trắc nghiệm từ vựng, 3 ngữ pháp).
- **Thứ tự nào đúng?** (`/game/<chặng>/thu-tu-cau`): 10 câu, mỗi câu 4 đến 6 mảnh; chấm theo danh sách thứ tự được chấp nhận, mảnh trộn ban đầu không bao giờ trùng thứ tự đúng.
- **Chú khỉ thông minh** (`/game/<chặng>/chu-khi`): 10 biển chạy vòng trên băng chuyền (14, 12, 10 giây theo sách), sai 3 lần liên tiếp thì thua; bật giảm chuyển động thì băng chuyền đứng yên và có nút ◀ ▶.
- **Loại chữ cái thừa** (`/game/<chặng>/chu-thua`): 10 từ thừa một chữ cái, chấm theo từ còn lại; B1 hiện sẵn nghĩa, B2 và C1 & C2 bấm nút Gợi ý.

Cách chạy:
- Luật chơi viết thuần trong `src/lib/game/engine.ts` (kiểm thử ở `tests/game.test.ts` và `tests/game2.test.ts`). Máy chủ (`src/lib/game/server.ts`) giữ bộ câu có đáp án trong bảng `gm_sessions`, ghi giờ bắt đầu và hạn chót 20 phút, chấm từng thao tác và khoá dòng để mỗi câu chỉ tính một lần. Trình duyệt chỉ nhận câu hỏi đã bỏ đáp án.
- Hết lượt: ghi kỷ lục (`gm_best`), XP (lần đầu 10 + 1 mỗi câu đúng, các lần sau 20%), từ sai vào kho từ với nguồn "game" ở hộp 1, câu sai của G1, G3, G5 vào sổ lỗi sai (`/game/loi-sai`); từ sai của G2, G6, G8 vào kho từ.
- Bảng xếp hạng tuần theo chặng và game: `/game/<chặng>/xep-hang?g=1`. Lượt bỏ dở không được tính.
- Khách chơi thử chặng B1-01, mỗi game một lượt, chạy ngay trên trình duyệt và không lưu.
- Quản trị ẩn hoặc hiện chặng và bản đồ ở `/quan-tri/game`.

Nội dung và tài nguyên:
- `db/content/game/destination.json`, `game3-maps.json`, `game-5-6-8.json` (410 câu ghép, 474 từ thừa chữ cái): nạp bằng `npm run db:seed:game` (kiểm tra số mục, trùng nghĩa, mẫu câu, số mảnh và thứ tự được chấp nhận của G5, quy tắc TC-03 đến TC-05 của G8, bản đồ trước khi nạp; chạy lại an toàn, giữ trạng thái ẩn hay hiện).
- `public/game/`: hình, hiệu ứng âm thanh, lời thoại, giọng đọc từ và giọng đọc câu G5 (`public/game/sentences/`, chỉ phát sau khi đã chấm). Hình từ vựng đổi sang tên ngẫu nhiên (`public/game/w/`, bảng đối chiếu `db/content/game/images.json`) để tên file không lộ đáp án ở game ghép cặp.
- Ghi công: Fluent Emoji, Copyright (c) Microsoft Corporation, MIT License (`public/game/licenses/`). Hiệu ứng âm thanh CC0 (SFX Kit by Wyzowl, plinkfx). Giọng đọc tạo bằng Kokoro-82M (Apache 2.0), chưa có người nghe duyệt. Chưa có nhạc nền.
