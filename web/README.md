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
