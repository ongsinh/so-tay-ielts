# Design System – Web học IELTS

*Rút ra từ giao diện aioenglish.com (đọc trực tiếp CSS đang chạy của trang Trang chủ, Video, hộp thoại "Chọn cách học" và trình phát video, ngày 19/12/2026). Tài liệu chỉ lấy **ngôn ngữ thiết kế** (màu, chữ, khoảng cách, bo góc, bóng, hành vi component). Không lấy logo, linh vật, ảnh minh hoạ, hoạ tiết ảnh, tên sản phẩm hay câu chữ thương hiệu của họ.*

## Bộ file

| File | Dùng để |
|---|---|
| `tokens.css` | CSS variables (sáng + tối) và class `.theme-<palette>` để đổi màu nhấn theo khu vực |
| `tokens.json` | Cùng bộ token ở dạng JSON (cho Figma Tokens, Tailwind config, app mobile…) |
| `components.css` | Style sẵn cho nút, badge, thẻ, input, tabs, toggle, option card, dialog, progress, video player, transcript, sidebar, toast |
| `preview.html` | Trang xem trực quan toàn bộ token và component (mở bằng trình duyệt, cần mạng để tải Google Fonts) |

Cách dùng nhanh:

```html
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Nunito:wght@400;500;600;700;800;900&family=Patrick+Hand&display=swap" rel="stylesheet">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components.css">

<section class="card card--dots theme-sky">…</section>   <!-- khu Listening -->
```

---

## 1. Tinh thần thiết kế

- **"Sổ tay giấy"**: nền giấy ấm (#f6f6f2) có hạt nhiễu nhẹ, các khối như tờ giấy màu dán lên, có nét chấm hoặc kẻ ô.
- **Pastel cho nền, màu đậm cho nhấn**: mỗi khu vực (kỹ năng) có 1 bộ 5 sắc độ: nền khối, nền thẻ, nét viền, màu nhấn, chữ đậm cùng tông.
- **Chữ đen-tím đậm (#1d1c27)** thay cho đen thuần; nút CTA chính là nút **màu mực** (nền #1d1c27, chữ kem).
- **Chữ đậm, tròn, thân thiện**: tiêu đề Bricolage Grotesque 800, nội dung Nunito 500–800, ghi chú viết tay Patrick Hand.
- **Bo góc lớn, bóng mềm có màu**: thẻ bo 22px, bóng đổ phía dưới pha màu của khu vực.
- **Chuyển động ngắn, nhẹ**: 0.16–0.24s, hover nhấc 1–4px, bấm thu nhỏ còn 96%.

## 2. Màu sắc

### 2.1 Màu nền tảng

| Token | Hex | Dùng cho |
|---|---|---|
| `--c-ink` | `#1d1c27` | Chữ chính, nút CTA, nền khung phụ đề |
| `--c-ink-2` | `#4b4858` | Chữ phụ, tab chưa chọn |
| `--c-ink-muted` | `#5e5a6b` | Chú thích, dòng dịch, placeholder |
| `--c-ink-on-dark` | `#fbf7ec` | Chữ trên nền mực |
| `--c-ground` | `#f6f6f2` | Nền trang |
| `--c-rail` | `#edebe3` | Nền sidebar, vùng phụ |
| `--c-surface` | `#fffdf8` | Thẻ, panel, sheet |
| `--c-surface-warm` | `#fbf7ec` | Header trang, dialog, khối "giấy ngà" |
| `--c-surface-alt` | `#f4efe6` | Vùng lõm, tab chưa chọn |
| `--c-field` | `#ffffff` | Nền input |
| `--c-hair` | `rgba(29,28,39,.10)` | Viền mảnh 1px (dùng nhiều nhất) |
| `--c-border` / `--c-border-strong` | `#d4d0c8` / `#d9cdb0` | Viền chuẩn / viền khung lớn |
| `--c-scrim` | `rgba(29,28,39,.55)` | Lớp phủ sau dialog |

### 2.2 Màu trạng thái

| Trạng thái | Đậm | Nền nhạt | Chữ |
|---|---|---|---|
| Thành công / Đúng | `#2a8259` | `#d1eddd` | `#1b6342` |
| Lỗi / Sai | `#c23b3b` | `#fbe2df` | `#8f2424` |
| Cảnh báo / Đang làm | `#f7cf55` | `#fff5d1` | `#5c4708` |
| Thông tin | `#4868e0` | `#dde4fc` | `#194a71` |
| Chuỗi ngày học (streak) | `#cb4b27` | `#ffe0d3` | `#9e3416` |
| Dòng dịch trên nền tối | `#f9d87d` | | |

### 2.3 Palette "giấy màu" theo khu vực

Mỗi palette có 5 token: `bg` (nền khối), `card` (thẻ bên trong), `line` (viền, nét chấm), `accent` (nút, thanh tiến độ, toggle), `text` (chữ đậm cùng tông).

| Palette | bg | card | line | accent | text | Gợi ý cho IELTS |
|---|---|---|---|---|---|---|
| sky | `#d2e7f8` | `#e9f5fc` | `#5fa3d3` | `#357bb5` | `#194a71` | Listening |
| mint | `#c4ead6` | `#ebf8f0` | `#5fb48c` | `#2a8259` | `#1d5640` | Reading |
| peach | `#fdd3ba` | `#fff0e6` | `#e58d5c` | `#cb4b27` | `#7a3511` | Writing |
| pink | `#fad9e5` | `#fdedf3` | `#dc7fa2` | `#c23a70` | `#88234d` | Speaking, Video |
| lavender | `#ddd0f7` | `#f3eefd` | `#9a83dc` | `#6a51c6` | `#47348a` | Từ vựng |
| yellow | `#fbe08c` | `#fff5d1` | `#d6aa2c` | `#b98608` | `#5c4708` | Ngữ pháp |
| kraft | `#e6d3aa` | `#f6eedb` | `#b3955a` | `#8c6d38` | `#57431c` | Thi thử |
| teal | `#d5eef0` | `#eef8f9` | `#85c9cf` | `#237b84` | `#164f55` | Từ điển |
| ivory | `#fbf6e7` | `#fffdf8` | `#d9cdb0` | `#4b4858` | `#1d1c27` | Trang chủ, trung tính |

Áp dụng: thêm class `theme-sky`, `theme-mint`… vào khối. Mọi component bên trong tự đổi `--accent`, `--accent-bg`, `--accent-card`, `--accent-line`, `--accent-text`, kể cả màu bóng đổ (`--tint`).

### 2.4 Màu theo band

`--band-0-4 #a7afbe` · `--band-4-5 #59bbf7` · `--band-5-6 #38a0f0` · `--band-6-7 #33cc8c` · `--band-7-9 #c389f5` (lấy từ thang "mức thành thạo" 5 bậc của tham chiếu, đổi tên theo band IELTS).

### 2.5 Dark mode

Đặt `data-theme="dark"` trên `<html>`. Nền chuyển sang nâu than `#23211d`, thẻ `#282622`, chữ kem `#f3ede0`, viền `#3a3731`. Palette màu khu vực giữ nguyên tên, chỉ nên giảm độ sáng nền khối nếu cần.

## 3. Typography

| Font | Vai trò | Nguồn |
|---|---|---|
| **Bricolage Grotesque** 600/800 | Tiêu đề, số liệu, chip, nút tốc độ | Google Fonts (miễn phí) |
| **Nunito** 400–900 | Nội dung, nút, input | Google Fonts |
| **Patrick Hand** | Ghi chú viết tay cạnh tiêu đề | Google Fonts |
| JetBrains Mono / Newsreader | Code, đoạn đọc dài kiểu báo (tuỳ chọn) | Google Fonts |

Thang chữ (size / line-height / weight / letter-spacing):

| Token | Thông số | Ví dụ dùng |
|---|---|---|
| `display` | 28 / 1.05 / 800 / -0.015em | Lời chào đầu trang |
| `h1` | 26 / 1.15 / 800 / -0.025em | Tên thẻ kỹ năng |
| `h2` | 24 / 1.4 / 800 / -0.015em | Tiêu đề section |
| `h3` | 21 / 1.15 / 800 / -0.015em | Tiêu đề khối nhỏ |
| `title` | 22 / 1.2 / 800 | Tiêu đề dialog |
| `body` | 15 / 1.4 / 500 | Nội dung |
| `body-lg` | 16 / 1.45 / 600 | Câu tiếng Anh trong bài |
| `small` | 13.5 / 1.35 / 600 | Mô tả thẻ, meta |
| `button` | 14 / 1 / 800 | Chữ trên nút |
| `chip` | 13 / 1.4 / 700 / -0.02em (Bricolage) | Badge |
| `caption` | 12.5 / 1.3 / 800 | Số đếm, nhãn nhỏ |
| `nav` | 11 / 1.1 / 800 | Nhãn dưới icon sidebar |
| `note` | 20 / 1.1 (Patrick Hand) | Ghi chú viết tay |
| `caption-en` / `caption-vi` | 22 / 500 · 16.5 / 700 | Phụ đề song ngữ trên player |

Quy tắc: tiêu đề luôn 800, nội dung không dưới 500, nhãn nút 800. Tiêu đề section có thể kết thúc bằng dấu chấm ("Khám phá.") để tạo giọng thân mật.

## 4. Spacing & layout

Thang 4px, có thêm bước lẻ 2/6/10/14/22 vì giao diện dùng nhiều:

`2 · 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 22 · 24 · 32 · 40 · 48 · 64` px

| Ngữ cảnh | Giá trị |
|---|---|
| Khoảng cách giữa các khối trên trang | 20px |
| Khoảng cách lưới thẻ | 14px |
| Padding khối lớn (card) | 20px 22px |
| Padding header trang | 10px 16px |
| Padding thẻ kỹ năng | 14px (đáy để trống cho minh hoạ) |
| Khoảng cách icon–chữ trong nút | 8px |
| Chiều cao control | 40px (chuẩn), 44px (nút lớn) |
| Vùng chạm tối thiểu | 40×40px |
| Sidebar dạng icon | 88px; mở rộng 236px |

## 5. Bo góc

| Token | Giá trị | Dùng cho |
|---|---|---|
| `xs` | 2px | Thumbnail video |
| `sm` | 4px | Từ có thể bấm trong câu |
| `chip` | 8px | Tag vuông ("Chương 1/12") |
| `ctl` | 12px | Input, icon vuông, toggle |
| `btn-sm` | 14px | Nút thường, segmented tabs |
| `btn` | 16px | Thẻ kỹ năng, option card |
| `card` | 22px | Khối, header, dialog, player |
| `card-lg` | 28px | Khối hero |
| `pill` | 999px | Chip, nút CTA tròn, thanh tiến độ |

Quy tắc lồng: bo trong = bo ngoài trừ padding (ví dụ khối 22px, padding 8px thì thẻ bên trong ~14px).

## 6. Đổ bóng

| Token | Mô tả |
|---|---|
| `ring` | Viền trong 1px 10% mực. Dùng cho chip, nút phụ, ô điều khiển |
| `soft` | Ring 16% + bóng 2px rất nhẹ. Nút viền |
| `btn` | `0 4px 14px` 18% mực. Nút CTA màu mực |
| `lift` | Ring + bóng hẹp phía dưới. Nút "nổi" như ô điểm danh |
| `paper` | **Bóng đặc trưng**: viền 1.25px, highlight trắng ở mép trên, bóng 1–2px nâu nhạt, và bóng dài 16–30px pha màu khu vực (`--tint`). Dùng cho khối, thẻ, header |
| `dialog` | 4 lớp, sâu nhất 32–64px. Dialog, popover |
| `field` | Bóng chìm vào trong. Input |
| `glow` | Viền màu nhấn + quầng sáng. Nút Play/Pause chính |

## 7. Chuyển động

| Token | Giá trị |
|---|---|
| quick | 0.16s (đóng popover, hover nhỏ) |
| hover | 0.22s |
| base | 0.24s (mở, trượt, đổi tab) |
| state | 0.3s (thanh tiến độ) |
| hero | 0.36s |
| ease-standard | `cubic-bezier(.65,0,.35,1)` |
| ease-hover | `cubic-bezier(.45,0,.55,1)` |
| ease-out | `cubic-bezier(.45,0,.25,1)` (nút) |
| Bấm nút / bấm thẻ | scale 0.96 / 0.98 |
| Hover thẻ | nhấc lên 4px |
| Stagger danh sách | 18ms mỗi phần tử |

Tôn trọng `prefers-reduced-motion` (đã có sẵn trong `components.css`).

## 8. Component

### 8.1 Nút (`.btn`)

| Biến thể | Class | Đặc điểm | Khi dùng |
|---|---|---|---|
| Primary | `.btn--primary` | Nền mực, chữ kem, bóng `btn` | 1 hành động chính mỗi màn ("Bắt đầu học") |
| Accent | `.btn--accent` | Nền màu khu vực | Hành động chính trong khu vực có màu |
| Soft | `.btn--soft` | Nền xám kem, ring | Huỷ, quay lại |
| Outline | `.btn--outline` | Nền trắng, ring đậm hơn | Nút phụ trên header, có thể kèm `.count` |
| Icon | `.btn--icon` | 44×44, bo 13px, nền trắng 80% | Cài đặt, toàn màn hình, thông tin |
| Round | `.btn--round` | Tròn, nền 6% mực | Điều khiển player |
| Link | `.btn--link` | Chữ Bricolage màu `accent-text` | "Xem tất cả →" |
| Cỡ | `.btn--sm` (40px), `.btn--pill` | | |

Trạng thái: hover nhấc 1px; active scale 0.96; focus viền 2px màu mực cách 2px; disabled mờ 45%.

### 8.2 Badge / Chip

- `.chip`: pill 26px, nền trắng 75%, ring, chữ Bricolage 13/700 màu `accent-text`. Dùng cho số người học, số bài.
- `.chip--level`: 28px, cho trình độ ("B2", "Band 6.5").
- `.chip--tag`: bo 8px, nền pastel, không viền ("Section 2 · 3/10").
- `.chip--success / --danger / --warning`: kết quả bài.
- `.count`: chấm tròn 24px nền màu nhấn, số trắng.

### 8.3 Thẻ & khối

- `.card`: nền `surface`, bo 22, padding 20/22, bóng `paper`.
- `.card--warm`, `.card--tinted`: nền ngà / nền pastel khu vực.
- `.card--dots`: nền chấm bi 14px. `.card--grid`: nền kẻ ô 22px. Dùng cho khối "khám phá" và thẻ kỹ năng.
- `.feature`: thẻ kỹ năng (chip → tiêu đề 26/800 → mô tả 13.5/600 → vùng minh hoạ). Hover nhấc 4px.
- `.page-header`: header đầu mỗi trang, nền pastel của khu vực, gồm tiêu đề + ô tìm kiếm + bộ lọc.

### 8.4 Input

- `.input`: cao 40, bo 12, nền trắng, **bóng chìm** (`field`), chữ 15/700. Có icon trái (`.field__icon`, padding-left 38px).
- Focus: thêm vòng 2px màu nhấn. Lỗi: `.input--error` vòng đỏ.
- `.select`: nền surface, mũi tên SVG bên phải, chữ 14/800.

### 8.5 Tabs

- **Segmented** (`.seg` / `.seg__item`): khung pastel nhạt, padding 3px, viền 0.8px; mỗi tab cao 40, bo 11. Tab chọn: nền pha 40% màu nhấn + ring 1.5px. Dùng để chuyển chế độ học (Dictation / Shadowing / Quiz / Subtitles).
- **Folder tab** (`.folder-tab`): bo `14 14 4 4`, gắn liền panel bên dưới. Dùng cho panel bên ("Phụ đề / Từ vựng").

### 8.6 Toggle có nhãn (`.toggle`)

Ô 40px bo 12, track 28×16 ở trên, nhãn 13/800 ở dưới. Bật: track màu nhấn, núm trượt 12px. Dùng cho "Bản dịch", "IPA".

### 8.7 Option card (`.option`)

Cao tối thiểu 64, bo 16, icon vuông 40 bo 12 nền pastel, tiêu đề 16/800 Bricolage + mô tả 13.5/600. Chọn (`aria-checked="true"`): nền màu nhấn, chữ kem. Có thêm `.option--correct` / `.option--wrong` cho trắc nghiệm.

### 8.8 Dialog

`.scrim` phủ 55% mực; `.dialog` rộng 512px, nền ngà, viền 2px `border-strong`, bo 22, bóng `dialog`. Header: tiêu đề 22/800 + nút đóng vuông 40. Footer căn phải: nút Soft + nút Primary.

### 8.9 Progress

Thanh 8px, bo pill, nền nâu 16%, phần chạy màu mực (`.progress`) hoặc màu nhấn (`.progress--accent`). Hiển thị % đậm bên phải.

### 8.10 Video player

Cấu trúc (xem `preview.html`, mục 7):

1. **Khung player** `.player`: nền surface, padding 8, bo 22, bóng paper.
2. **Video** `.player__video`: 16:9, bo 14; nhãn thời gian góc dưới trái (nền mực 75%, chữ trắng 14/800); nút play giữa tròn 44, nền trắng 85%.
3. **Khung phụ đề** `.player__stage`: nền mực, bo 14, căn giữa. Dòng EN 22/500 trắng, phần chưa đọc trắng 55%; dòng VI 16.5/700 màu vàng `#f9d87d`.
4. **Thanh điều khiển** `.player__controls`: nút tròn 44 (trước, âm lượng, lặp, sau); **Play/Pause** 46 có viền màu nhấn và quầng sáng; thanh tua `.seek` (track 6px, núm 18px viền trắng); nhóm tốc độ `.speed` (0,8x · 1x · 1,2x, nút chọn nền màu nhấn); nút bật phụ đề trạng thái `--on`.
5. **Transcript** `.transcript` / `.cue`: từng câu EN 15.4/600 + VI 13.8/600 xám, phân cách bằng hairline. Câu đang phát: viền 2px `accent-line` + nền `accent-card`; từ đang đọc gạch chân màu nhấn.

### 8.11 Sidebar dạng rail

Rộng 88, nền `rail`, viền 2px `border-strong`, bo 22. Mỗi mục: icon 36 bo 10 + nhãn 11/800. Mục đang mở: nền pastel khu vực, viền `accent-line`, bóng màu nhấn phía dưới.

### 8.12 Toast

Pill bo 16, nền xanh lá nhạt (ok) hoặc hồng nhạt (lỗi), bóng `dialog`, chữ 700.

## 9. Nguyên tắc khi áp dụng cho web IELTS

1. **Mỗi kỹ năng một palette**, giữ cố định trên sidebar, header trang, thẻ, nút accent và thanh tiến độ để người học nhận ra mình đang ở đâu.
2. **Một CTA màu mực mỗi màn hình.** Nút accent chỉ dùng trong khối cùng màu.
3. **Nền pastel thì chữ dùng `ink` hoặc `accent-text`**, không dùng chữ `accent` trên nền `bg` (độ tương phản thấp). Chữ trắng chỉ đặt trên `accent` hoặc `ink`.
4. **Thẻ trong khối dùng `accent-card`**, không đặt pastel lên pastel cùng độ đậm.
5. **Bài thi (Listening/Reading test)** nên dùng nền `surface` trắng ngà, bớt hoạ tiết chấm/ô để tập trung đọc; giữ hoạ tiết cho trang tổng quan.
6. **Không sao chép thương hiệu**: tự làm logo, linh vật, bộ minh hoạ và texture riêng. Bộ token này đã dùng hạt nhiễu SVG tự tạo thay cho ảnh texture của bên tham chiếu, và đổi toàn bộ tên token sang ngữ cảnh IELTS.

## 10. Ghi chú về nguồn

- Giá trị lấy từ CSS variables và computed style trên trình duyệt đã đăng nhập, ở chế độ sáng, khung 1024px.
- Một số màu gốc khai báo dạng HSL, đã đổi sang HEX. Một số giá trị (palette teal, chữ cùng tông của sky/pink) được làm tròn hoặc bổ sung cho đủ bộ 5 sắc độ.
- Dark mode chỉ lấy các token nền tảng; palette khu vực ở chế độ tối nên kiểm tra lại độ tương phản khi làm thật.
