---
title: "Phân tích nghiệp vụ – Module Video luyện tập (AIO English)"
subtitle: "Phiên bản 1.0 – khảo sát trực tiếp trên aioenglish.com"
date: "19/12/2026"
---

# 1. Thông tin tài liệu

| Mục | Nội dung |
|---|---|
| Hệ thống tham chiếu | AIO English – https://aioenglish.com (web, PWA, iOS, Android dùng chung tài khoản) |
| Module | Video luyện tập (`/video`, `/video?tab=cua-toi`, `/video/{slug}?mode=...`) |
| Phiên bản | 1.0 |
| Ngày khảo sát | 19/12/2026 |
| Mục đích | Mô tả luồng người dùng, chức năng, quy tắc nghiệp vụ, đối tượng dữ liệu và use case của module, làm tài liệu tham chiếu cho dự án Web học IELTS |

**Nguồn khảo sát:**

1. Dùng thử trực tiếp module Video bằng tài khoản đã đăng nhập (thư viện, bộ lọc, 4 chế độ học, Video của tôi).
2. Trang giới thiệu aioenglish.com, mô tả ứng dụng trên App Store (bản 1.2.8, 07/12/2026).
3. Điều khoản sử dụng và Chính sách quyền riêng tư (cập nhật 19/12/2026).

**Quy ước nhãn:**

- **[XN]** Đã xác nhận (quan sát trực tiếp hoặc có trong tài liệu chính thức của sản phẩm).
- **[SD]** Suy diễn từ hành vi quan sát được, chưa kiểm chứng đầy đủ.

# 2. Tổng quan module

## 2.1 Mục tiêu nghiệp vụ

Giúp người học Việt Nam luyện **nghe – nói – chép chính tả** tiếng Anh bằng video bản ngữ thật, theo nguyên tắc "một video, bốn cách học". Mỗi video được tách thành từng câu có mốc thời gian, bản dịch tiếng Việt và phiên âm IPA, nên cùng một ngữ liệu có thể dùng cho cả nghe hiểu, chính tả, phát âm và kiểm tra hiểu bài.

## 2.2 Số liệu thư viện tại thời điểm khảo sát [XN]

| Chỉ số | Giá trị |
|---|---|
| Tổng video trong thư viện chung | 853 (trang chủ giới thiệu ghi 764, số liệu marketing chưa cập nhật) |
| Số kênh nguồn | 16 kênh hiển thị ở mục "Theo kênh" (ví dụ BBC Learning English 134 video, TED-Ed 127, TED 41, Inside Edition 34, Vietnam Today 33…) |
| Độ khó | Gắn nhãn CEFR từng video (A2, B1, B2, C1…) |
| Chủ đề | 34 chủ đề trong 4 nhóm; một video có thể thuộc nhiều chủ đề |

## 2.3 Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Thư viện video chung, tìm kiếm, bộ lọc chủ đề/độ khó, duyệt theo kênh | Lưu trữ tệp video (phát qua YouTube nhúng) |
| 4 chế độ học: Dictation, Shadowing, Quiz, Subtitles | Thanh toán (dịch vụ miễn phí, không quảng cáo) |
| Công cụ hỗ trợ: tốc độ, lặp câu, chuyển câu, tra từ, bản dịch, IPA | Biên tập video |
| Video của tôi: thêm video YouTube, AI chia câu và dịch | |
| Tiến độ, video gần đây, đề xuất video liên quan | |
| Liên kết sang Từ điển, kho từ vựng, XP, chuỗi ngày, Bảng tin | |

## 2.4 Liên kết với module khác

- **Từ điển / Từ vựng:** chạm vào từ trong phụ đề mở thẻ tra nhanh (IPA, loại từ, nghĩa, phát âm), có nút lưu từ (★) và mở từ điển đầy đủ. [XN]
- **XP, chuỗi ngày, Bảng tin:** kết quả học cộng XP theo kết quả, bài hoàn thành lần đầu có thể hiện trên Bảng tin. [XN theo chính sách]
- **Phát âm:** Shadowing ghi âm câu nói để so với câu mẫu. [XN về ghi âm; cách chấm SD]

# 3. Tác nhân

| Tác nhân | Mô tả |
|---|---|
| Khách | Chỉ xem trang giới thiệu. Truy cập `/video` bị chuyển tới `/auth/login?redirect=/video`. [XN] |
| Học viên | Đã đăng nhập (Google, Apple hoặc email). Dùng toàn bộ chức năng. [XN] |
| Quản trị nội dung | Biên soạn thư viện, gắn chủ đề, độ khó, soạn câu hỏi Quiz; duyệt video người dùng vào thư viện chung. [XN về việc duyệt theo chính sách, chi tiết SD] |
| AI | Chia câu, dịch nghĩa video người dùng thêm; ước lượng độ khó. [XN về chia câu và dịch] |
| YouTube | Trình phát nhúng ở chế độ youtube-nocookie. [XN] |

# 4. Màn hình và chức năng

## 4.1 Màn hình Thư viện video (`/video`) [XN]

| Khu vực | Nội dung |
|---|---|
| Thanh đầu trang | Tiêu đề "Video luyện tập", nút **Video của tôi** (kèm số lượng), nút liên kết (thêm video), ô **Tìm video, kênh…**, nút **Chọn chủ đề & độ khó** |
| Gợi ý bắt đầu / Nghe tiếp | Một video gợi ý hoặc video đang học dở: tiêu đề Anh – Việt, kênh, số câu, thanh % tiến độ, nút **Bắt đầu** |
| Bốn cách học | 4 thẻ Dictation, Shadowing, Quiz, Subtitles giới thiệu chế độ |
| Khám phá | Băng chuyền video (thumbnail, thời lượng, tiêu đề Anh và tiêu đề dịch, kênh, nhãn CEFR), nút **Xem tất cả (853)** |
| Video nổi bật | Danh sách video được chọn lọc |
| Bài học mới | Video mới thêm vào thư viện |
| Theo kênh | 16 kênh, mỗi kênh có số video, thời lượng trung bình mỗi bài và trình độ chủ yếu |

**Bộ lọc "Chọn chủ đề & độ khó"** [XN]

- Độ khó: Tất cả, A1–A2, B1–B2, C1–C2 (chọn một).
- Kiến thức: Học thuật (40), Khoa học (115), Công nghệ (35), Lịch sử (38), Thiên nhiên & Môi trường (65), Động vật (68), Học ngôn ngữ (310).
- Đời sống: Đời sống thường ngày, Giao tiếp hằng ngày, Ẩm thực & Nấu ăn, Sức khoẻ & Y tế, Thời trang & Làm đẹp, Mua sắm & Tiêu dùng, Tâm lý & Quan hệ, Gia đình & Nuôi dạy con.
- Công việc & Phát triển: Kinh doanh & Tài chính, Công việc & Nghề nghiệp, Phát triển bản thân, Diễn thuyết & Truyền cảm hứng, Phỏng vấn & Talkshow.
- Giải trí & Văn hoá: Giải trí & Điện ảnh, Âm nhạc, Thể thao, Trò chơi & Game (0), Vlog & Đời thường, Thiếu nhi & Hoạt hình, Nghệ thuật & Thiết kế, Văn hoá & Lễ hội, Du lịch & Khám phá, Tin tức & Thời sự.
- Mỗi chủ đề hiện số video; có nút **Xoá hết bộ lọc**.

## 4.2 Hộp thoại "Chọn cách học" [XN]

Bấm vào một video mở hộp thoại: thẻ tóm tắt video (thumbnail, tiêu đề, kênh, thời lượng, CEFR), 4 lựa chọn chế độ kèm mô tả ngắn (Dictation: Nghe và chép lại; Shadowing: Nghe và nói lại; Quiz: Nghe và làm trắc nghiệm; Subtitles: Xem phụ đề song ngữ). Mặc định chọn Dictation. Nút **Huỷ** và **Bắt đầu học**.

## 4.3 Màn hình học video (`/video/{slug}?mode=...`) – phần dùng chung [XN]

| Thành phần | Mô tả |
|---|---|
| Thanh đầu | Nút quay về Video, menu điều hướng, tiêu đề video, 4 tab chuyển chế độ, nút **Hướng dẫn nhanh**, **Cài đặt**, **Toàn màn hình** |
| Trình phát | YouTube nhúng, nhãn kênh, trạng thái phụ đề trên video ("Phụ đề đang ẩn"), thanh tiến trình |
| Điều khiển | Câu trước, Phát âm câu này, Phát/Tạm dừng, Lặp lại câu này liên tục, Câu tiếp theo, Tốc độ 0,8x / 1x / 1,2x |
| Bảng bên | Tab **Phụ đề** (danh sách câu) và **Đề xuất** (video liên quan: Tất cả / Cùng chủ đề / Cùng kênh); công tắc **Bản dịch** và **Phiên âm IPA** |
| Cài đặt bài học | Tốc độ phát; **Tự sang câu** (tự chuyển câu sau 3 giây khi làm đúng); Cỡ chữ (-A / 100% / +A) |

Mã chế độ trên URL: `dictation`, `shadowing`, `quiz`, `chill` (tương ứng Subtitles).

## 4.4 Chế độ Dictation – Nghe và chép lại [XN]

- Mỗi lượt là một câu ("Câu 1 / 17"). Video tự phát đoạn của câu rồi dừng.
- Ô nhập hiển thị **số ô trống bằng số từ**, độ dài ô gợi ý độ dài từ.
- Khu "Câu mẫu": câu tiếng Anh bị che, **bản dịch tiếng Việt hiện sẵn** làm gợi ý. Nút **Hiện cả câu** và **Hiện từ này** (hiện từng từ).
- Gợi ý **Danh từ riêng** (ví dụ "Yumi", "Hakone") hiện sẵn để người học không bị trừ vì tên riêng.
- Gửi bằng Enter. Từ sai tô đỏ, con trỏ quay về từ sai để sửa; từ đúng tô xanh. Không phân biệt hoa/thường, bỏ qua dấu câu (gõ "where are you from Yumi" được chấp nhận cho "Where are you from, Yumi").
- Khi đúng: câu mẫu hiện ra, câu được đánh dấu ✓ trong bảng Phụ đề, tiến độ tăng ("1/17 câu đã chép", 6% ĐÃ XONG), tự sang câu sau 3 giây nếu bật Tự sang câu.
- Bảng Phụ đề **làm mờ các câu chưa chép**, chỉ hiện "Câu đang chép: 4 từ, 2 giây" để không lộ đáp án.
- Nút **Xoá chữ đã gõ**.

## 4.5 Chế độ Shadowing – Nghe và nói lại [XN]

- Hiện câu tiếng Anh tách từng từ và bản dịch.
- Nút **Bắt đầu ghi âm** (phím tắt Enter), **tối đa 30 giây** mỗi lần, **Nghe mẫu**, **Nghe lại** bản ghi của mình.
- Tiến độ đếm theo "x / 17 câu đã nói".
- Cách chấm: nhận dạng giọng nói thành chữ rồi so với câu mẫu; trên app di động nhận dạng ngay trên máy, không tải audio lên. [XN theo App Store; giao diện chấm trên web chưa kiểm chứng vì cần cấp quyền micro]

## 4.6 Chế độ Quiz – Nghe và làm trắc nghiệm [XN]

- Bảng "Trắc nghiệm" gồm **5 câu hỏi**, mỗi câu **3 phương án A/B/C**, nội dung câu hỏi bằng tiếng Anh, bám sát nội dung video.
- Bộ đếm "x/5 đã chọn"; nút **Nộp bài (x/5)** chỉ bật khi đã chọn đủ 5 câu.
- Sau khi nộp: điểm "4/5 câu đúng – 80%", từng câu tô đúng/sai, kèm **giải thích tiếng Việt có trích câu gốc** và nút **Xem đoạn** (tua video tới đoạn chứa đáp án).
- Hai nút sau khi nộp: **Chép chính tả bài này** (chuyển sang Dictation) và **Làm lại**.
- Video vẫn phát được trong lúc làm Quiz; bảng Phụ đề hiện đầy đủ (người học có thể đọc phụ đề khi làm). [XN]

## 4.7 Chế độ Subtitles – Xem phụ đề song ngữ (`mode=chill`) [XN]

- Video phát liên tục, phụ đề Anh hiện trên video, **mỗi từ là một nút bấm được**.
- Bảng Phụ đề làm nổi bật câu đang phát, gạch chân từ đang đọc (karaoke), câu đã qua có dấu ✓.
- Chạm vào từ mở **thẻ tra nhanh**: từ, nút nghe, IPA, loại từ, nghĩa chính, nghĩa mở rộng, nút **lưu từ (★)**, nút **mở từ điển**.
- Nút **Ẩn phụ đề**, **Thu gọn phụ đề**.

## 4.8 Video của tôi (`/video?tab=cua-toi`) [XN]

| Thành phần | Mô tả |
|---|---|
| Thêm video YouTube | 3 bước giới thiệu: Dán link (video YouTube có phụ đề) → AI chia câu & dịch (tự tách từng câu, dịch nghĩa) → Luyện 4 chế độ |
| Ô "Link YouTube" | Kèm hạn mức **"Còn 3/3 lượt hôm nay"**, nút **Thêm** |
| Lưu ý | Video dài tối đa **30 phút**; phát âm không rõ (ca nhạc, ồn ào) ảnh hưởng độ chính xác phụ đề |
| Xem gần đây | Video đã mở gần đây, cả video chung và video của tôi |
| Thư viện của bạn | Danh sách video đã thêm, nhãn "Của tôi", CEFR, **"Còn N ngày"** trước khi tự xoá; menu có **Xoá bài học** |

# 5. Luồng người dùng

## 5.1 Luồng tổng quát

```mermaid
flowchart TD
    A[Trang giới thiệu] -->|Mở Video| B{Đã đăng nhập?}
    B -- Chưa --> C[Đăng nhập: Google / Apple / Email]
    C -->|redirect=/video| D
    B -- Rồi --> D[Thư viện video]
    D --> D1[Tìm kiếm / Lọc chủ đề, độ khó / Theo kênh]
    D1 --> E
    D --> E[Chọn video]
    D --> F[Video của tôi]
    F --> G[Dán link YouTube] --> H{Hợp lệ? Có phụ đề? ≤30 phút? Còn lượt?}
    H -- Không --> I[Báo lỗi]
    H -- Có --> J[AI chia câu và dịch] --> E
    E --> K[Hộp thoại Chọn cách học]
    K --> L1[Dictation]
    K --> L2[Shadowing]
    K --> L3[Quiz]
    K --> L4[Subtitles]
    L1 & L2 & L3 & L4 --> M[Lưu tiến độ, thời gian học, XP]
    L3 -->|Chép chính tả bài này| L1
    M --> N[Đề xuất: cùng chủ đề / cùng kênh] --> E
```

## 5.2 Luồng Dictation

```mermaid
flowchart TD
    S[Bắt đầu câu n] --> P[Phát đoạn câu n rồi dừng]
    P --> T[Người học gõ vào các ô từ]
    T --> H{Cần trợ giúp?}
    H -- Phát lại / giảm tốc / lặp câu --> P
    H -- Hiện từ này / Hiện cả câu --> T
    H -- Không --> SB[Enter để gửi]
    SB --> C{Khớp từng từ?}
    C -- Có từ sai --> R[Tô đỏ từ sai, đưa con trỏ về từ sai] --> T
    C -- Đúng hết --> OK[Tô xanh, hiện câu mẫu, đánh dấu ✓, cập nhật %]
    OK --> AN{Tự sang câu bật?}
    AN -- Có --> W[Chờ 3 giây] --> NX
    AN -- Không --> NX[Người học bấm Câu tiếp theo]
    NX --> E{Còn câu?}
    E -- Có --> S
    E -- Hết --> F[Hoàn thành 100%]
```

## 5.3 Luồng Quiz

1. Người học xem video (có thể bật phụ đề, đổi tốc độ).
2. Chọn đáp án cho cả 5 câu (nút Nộp bài bị khoá tới khi đủ 5/5).
3. Nộp bài → hệ thống chấm, hiện điểm và %, tô đúng/sai, giải thích tiếng Việt kèm trích dẫn.
4. Người học bấm **Xem đoạn** để nghe lại đoạn chứa đáp án.
5. Chọn **Làm lại** hoặc **Chép chính tả bài này**.

## 5.4 Luồng thêm video của tôi

1. Mở tab Video của tôi, dán link YouTube.
2. Hệ thống kiểm tra: đúng định dạng YouTube, có phụ đề, dài ≤ 30 phút, còn lượt trong ngày.
3. AI tách câu, dịch tiếng Việt, ước lượng CEFR.
4. Video vào "Thư viện của bạn" với nhãn "Của tôi" và bộ đếm "Còn 30 ngày".
5. Sau 30 ngày kể từ ngày thêm, video tự xoá (trừ khi đã được duyệt vào thư viện chung).

# 6. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nhãn |
|---|---|---|
| BR-01 | Bắt buộc đăng nhập để dùng module; truy cập khi chưa đăng nhập chuyển tới trang đăng nhập với `redirect=/video`, đăng nhập xong quay lại đúng trang. | XN |
| BR-02 | Video phát qua trình phát YouTube nhúng (youtube-nocookie). Hệ thống không lưu và không phân phối lại tệp video; chỉ lưu phụ đề, bản dịch, câu luyện do hệ thống xử lý. | XN |
| BR-03 | Mỗi video học được bằng 4 chế độ độc lập; người học chuyển chế độ bất kỳ lúc nào qua tab trên đầu màn hình học. | XN |
| BR-04 | Video được tách thành các câu có mốc thời gian; câu là đơn vị học và đơn vị tính tiến độ ở Dictation và Shadowing. | XN |
| BR-05 | Mỗi video gắn một nhãn CEFR và có thể thuộc nhiều chủ đề. Bộ lọc độ khó gom theo nhóm A1–A2, B1–B2, C1–C2. | XN |
| BR-06 | Dictation: so khớp **từng từ**, không phân biệt hoa/thường, bỏ qua dấu câu. Từ sai được tô đỏ và người học phải sửa tới khi đúng mới hoàn thành câu. | XN |
| BR-07 | Dictation: danh từ riêng trong câu được hiện sẵn làm gợi ý; bản dịch tiếng Việt hiện sẵn; câu tiếng Anh bị che tới khi làm đúng hoặc người học chọn hiện. | XN |
| BR-08 | Dictation: phụ đề các câu chưa chép bị làm mờ trong bảng Phụ đề để tránh lộ đáp án. | XN |
| BR-09 | Tự sang câu: khi bật, hệ thống tự chuyển sang câu tiếp **3 giây** sau khi làm đúng. Mặc định bật. | XN |
| BR-10 | Tốc độ phát chỉ có 3 mức: 0,8x, 1x (mặc định), 1,2x. | XN |
| BR-11 | Shadowing: mỗi lần ghi âm tối đa **30 giây**. | XN |
| BR-12 | Shadowing trên app di động: nhận dạng giọng nói trên thiết bị, không tải audio lên; lần đầu tải mô hình khoảng 60 MB, hỏi trước nếu dùng dữ liệu di động. | XN |
| BR-13 | Quiz: 5 câu trắc nghiệm, 3 phương án; chỉ nộp được khi đã chọn đủ 5 câu; chấm ngay, hiện giải thích tiếng Việt và cho tua tới đoạn chứa đáp án. | XN |
| BR-14 | Quiz cho phép làm lại không giới hạn. | XN (có nút Làm lại) |
| BR-15 | Thêm video của tôi: chỉ nhận link YouTube có phụ đề, dài **tối đa 30 phút**. | XN |
| BR-16 | Thêm video của tôi: hạn mức **3 lượt mỗi ngày**, lượt mới mở lúc 00:00. | XN (00:00 theo chuỗi thông báo hạn mức dùng chung trong ứng dụng) |
| BR-17 | Video người dùng thêm, chưa được duyệt vào thư viện chung, **tự xoá sau 30 ngày kể từ ngày thêm**, dù đã học hay chưa. Mỗi video hiện số ngày còn lại. Người học tự xoá được bất kỳ lúc nào; xoá tài khoản thì xoá ngay. | XN |
| BR-18 | Video người dùng thêm có thể được đội ngũ duyệt vào thư viện chung. | XN (nêu trong chính sách), tiêu chí duyệt SD |
| BR-19 | XP tính theo kết quả học, không theo thời gian mở ứng dụng; mỗi mục chỉ được thưởng XP một lần. | XN |
| BR-20 | Tiến độ lưu trên máy chủ; khi mất mạng, tiến độ được xếp hàng chờ trên thiết bị và đồng bộ lại. | XN |
| BR-21 | Bài hoàn thành lần đầu có thể lên Bảng tin theo lựa chọn quyền riêng tư; tin chỉ hiện tên tính năng và thời điểm, không hiện tên bài. | XN |
| BR-22 | Không được dùng bot, script để thu thập video, phụ đề; hệ thống giới hạn tần suất chống lạm dụng. | XN |

# 7. Đối tượng dữ liệu

## 7.1 Danh sách thực thể

| Thực thể | Thuộc tính chính | Nguồn |
|---|---|---|
| **Video** | video_id, slug (ví dụ `en-describing-your-hometown-adjectives-prepositions`), youtube_id, tiêu đề EN, tiêu đề VI, kênh, thời lượng, số câu, CEFR, loại (chung / của tôi), trạng thái duyệt, ngày thêm, ngày hết hạn | XN |
| **Kênh (Channel)** | channel_id, tên, số video, thời lượng TB/bài, trình độ chủ yếu, ảnh đại diện | XN |
| **Chủ đề (Topic)** | topic_id, tên, nhóm (Kiến thức, Đời sống, Công việc & Phát triển, Giải trí & Văn hoá), số video | XN |
| **Video_Topic** | video_id, topic_id (quan hệ nhiều – nhiều) | XN |
| **Câu (Segment)** | segment_id, video_id, thứ tự, start_ms, end_ms, câu EN, bản dịch VI, IPA, danh sách danh từ riêng | XN |
| **Câu hỏi Quiz** | question_id, video_id, thứ tự, nội dung, 3 phương án, đáp án đúng, giải thích VI, segment_id dẫn chứng (cho nút Xem đoạn) | XN |
| **Tiến độ video (VideoProgress)** | user_id, video_id, chế độ, số câu đã hoàn thành, %, lần học cuối | XN |
| **Lượt làm câu (SegmentAttempt)** | user_id, segment_id, chế độ, nội dung gõ / bản ghi chữ, kết quả, số lần sai, có dùng gợi ý | SD |
| **Lượt làm Quiz (QuizAttempt)** | user_id, video_id, đáp án đã chọn, số câu đúng, %, thời điểm nộp | XN |
| **Yêu cầu thêm video (UserVideoRequest)** | user_id, youtube_url, trạng thái xử lý (chờ / thành công / lỗi), lý do lỗi, thời điểm | SD |
| **Hạn mức hằng ngày (DailyQuota)** | user_id, tính năng, ngày, số lượt đã dùng, giới hạn (3) | XN |
| **Cài đặt học video** | user_id, tốc độ, tự sang câu, cỡ chữ, bật bản dịch, bật IPA (lưu trên thiết bị) | XN |
| **Từ đã lưu (SavedWord)** | user_id, từ, nguồn (video_id, segment_id), lịch ôn SRS | XN |
| **Sổ XP (XPLedger)** | user_id, mã mục được thưởng, số XP, thời điểm | XN |
| **Lịch sử xem (RecentlyWatched)** | user_id, video_id, thời điểm mở gần nhất | XN |

## 7.2 Sơ đồ quan hệ

```mermaid
erDiagram
    CHANNEL ||--o{ VIDEO : "có"
    VIDEO }o--o{ TOPIC : "thuộc"
    VIDEO ||--|{ SEGMENT : "gồm"
    VIDEO ||--o{ QUIZ_QUESTION : "có 5"
    QUIZ_QUESTION }o--|| SEGMENT : "dẫn chứng"
    USER ||--o{ VIDEO : "thêm (video của tôi)"
    USER ||--o{ VIDEO_PROGRESS : "có"
    VIDEO ||--o{ VIDEO_PROGRESS : "được học"
    USER ||--o{ SEGMENT_ATTEMPT : "làm"
    SEGMENT ||--o{ SEGMENT_ATTEMPT : "được làm"
    USER ||--o{ QUIZ_ATTEMPT : "nộp"
    USER ||--o{ SAVED_WORD : "lưu"
    SEGMENT ||--o{ SAVED_WORD : "nguồn"
    USER ||--o{ DAILY_QUOTA : "dùng"
    USER ||--o{ XP_LEDGER : "nhận"
    USER ||--o{ RECENTLY_WATCHED : "xem"
```

## 7.3 Vòng đời video người dùng thêm

```mermaid
stateDiagram-v2
    [*] --> DangXuLy: Dán link, bấm Thêm
    DangXuLy --> TuChoi: Không có phụ đề / >30 phút / link sai / hết lượt
    DangXuLy --> HoatDong: AI chia câu, dịch xong (Còn 30 ngày)
    HoatDong --> DaXoa: Người học xoá / xoá tài khoản
    HoatDong --> HetHan: Đủ 30 ngày kể từ ngày thêm
    HoatDong --> ThuVienChung: Đội ngũ duyệt
    HetHan --> [*]
    DaXoa --> [*]
    TuChoi --> [*]
```

# 8. Use case

## 8.1 Danh sách use case

| Mã | Tên use case | Tác nhân |
|---|---|---|
| UC-01 | Duyệt thư viện video (gợi ý, khám phá, nổi bật, bài mới, theo kênh) | Học viên |
| UC-02 | Tìm kiếm video, kênh | Học viên |
| UC-03 | Lọc video theo chủ đề và độ khó | Học viên |
| UC-04 | Chọn cách học cho một video | Học viên |
| UC-05 | Học Dictation | Học viên |
| UC-06 | Học Shadowing | Học viên |
| UC-07 | Làm Quiz | Học viên |
| UC-08 | Xem với phụ đề song ngữ (Subtitles) | Học viên |
| UC-09 | Điều khiển phát (tốc độ, lặp câu, chuyển câu, toàn màn hình) | Học viên |
| UC-10 | Tra từ và lưu từ từ phụ đề | Học viên |
| UC-11 | Tuỳ chỉnh cài đặt bài học (tự sang câu, cỡ chữ, bản dịch, IPA) | Học viên |
| UC-12 | Xem video đề xuất (cùng chủ đề, cùng kênh) | Học viên |
| UC-13 | Thêm video YouTube của tôi | Học viên, AI |
| UC-14 | Quản lý video của tôi (xem, xoá, theo dõi ngày hết hạn) | Học viên |
| UC-15 | Tiếp tục học video dở (Nghe tiếp, Xem gần đây) | Học viên |
| UC-16 | Quản lý thư viện, chủ đề, câu hỏi Quiz, duyệt video người dùng | Quản trị nội dung |
| UC-17 | Tự xoá video người dùng hết hạn | Hệ thống |

## 8.2 Đặc tả use case chính

### UC-05 Học Dictation

| Mục | Nội dung |
|---|---|
| Tác nhân | Học viên |
| Tiền điều kiện | Đã đăng nhập; video đã được tách câu |
| Hậu điều kiện | Câu hoàn thành được đánh dấu ✓; tiến độ %, thời gian học, XP được lưu |
| Luồng chính | 1. Học viên chọn video, chọn Dictation, bấm Bắt đầu học. 2. Hệ thống phát đoạn câu *n* rồi dừng, hiện các ô từ, bản dịch tiếng Việt, gợi ý danh từ riêng. 3. Học viên gõ câu và nhấn Enter. 4. Hệ thống so khớp từng từ. 5. Đúng hết: tô xanh, hiện câu mẫu, đánh dấu ✓, cập nhật tiến độ. 6. Sau 3 giây hệ thống chuyển sang câu *n+1*. 7. Lặp lại tới câu cuối. |
| Luồng thay thế | 3a. Học viên phát lại, lặp câu liên tục hoặc giảm tốc 0,8x. 3b. Học viên bấm Hiện từ này hoặc Hiện cả câu. 3c. Học viên bấm Xoá chữ đã gõ. 5a. Có từ sai: tô đỏ, đưa con trỏ về từ sai, quay lại bước 3. 6a. Tự sang câu tắt: học viên tự bấm Câu tiếp theo. |
| Ngoại lệ | E1. Mất mạng: tiến độ vào hàng đợi trên thiết bị, đồng bộ sau. E2. Video YouTube không phát được: thông báo lỗi, đề xuất video khác. |
| Quy tắc | BR-04, BR-06, BR-07, BR-08, BR-09, BR-10, BR-19, BR-20 |

### UC-06 Học Shadowing

| Mục | Nội dung |
|---|---|
| Tiền điều kiện | Đã đăng nhập; đã cấp quyền micro |
| Luồng chính | 1. Học viên chọn Shadowing. 2. Hệ thống hiện câu *n* (EN tách từ, VI). 3. Học viên bấm Nghe mẫu. 4. Học viên bấm Bắt đầu ghi âm (hoặc Enter) và nói lại câu, tối đa 30 giây. 5. Hệ thống nhận dạng và so với câu mẫu, hiện kết quả. 6. Học viên Nghe lại bản ghi, ghi âm lại hoặc sang câu tiếp. |
| Luồng thay thế | 4a. Quá 30 giây: tự dừng ghi âm. 4b. Chưa cấp quyền micro: hướng dẫn cấp quyền. 4c. (App) chưa có mô hình giọng nói: đề nghị tải khoảng 60 MB. |
| Quy tắc | BR-11, BR-12, BR-19 |

### UC-07 Làm Quiz

| Mục | Nội dung |
|---|---|
| Tiền điều kiện | Đã đăng nhập; video có bộ 5 câu hỏi |
| Luồng chính | 1. Học viên chọn Quiz, xem video. 2. Chọn đáp án cho 5 câu (bộ đếm x/5 đã chọn). 3. Bấm Nộp bài (5/5). 4. Hệ thống chấm, hiện "x/5 câu đúng" và %, tô đúng/sai, giải thích tiếng Việt từng câu. 5. Học viên bấm Xem đoạn để tua tới đoạn chứa đáp án. |
| Luồng thay thế | 3a. Chưa chọn đủ: nút Nộp bài bị khoá. 5a. Bấm Làm lại: xoá lựa chọn, làm lại. 5b. Bấm Chép chính tả bài này: chuyển sang UC-05 cùng video. |
| Quy tắc | BR-13, BR-14, BR-19 |

### UC-13 Thêm video YouTube của tôi

| Mục | Nội dung |
|---|---|
| Tiền điều kiện | Đã đăng nhập; còn lượt trong ngày |
| Luồng chính | 1. Học viên mở Video của tôi. 2. Dán link YouTube, bấm Thêm. 3. Hệ thống kiểm tra link, phụ đề, thời lượng, hạn mức. 4. AI chia câu, dịch tiếng Việt, gắn CEFR. 5. Hạn mức giảm 1 ("Còn 2/3 lượt hôm nay"). 6. Video xuất hiện trong Thư viện của bạn với nhãn "Của tôi" và "Còn 30 ngày". |
| Ngoại lệ | 3a. Link không phải YouTube: báo lỗi. 3b. Video không có phụ đề: báo không hỗ trợ. 3c. Dài hơn 30 phút: từ chối. 3d. Hết lượt: thông báo hết lượt, lượt mới mở lúc 00:00. 4a. Phụ đề kém (nhạc, ồn): vẫn tạo bài nhưng có thể sai, học viên được cảnh báo trước. |
| Quy tắc | BR-15, BR-16, BR-17, BR-18 |

### UC-10 Tra từ và lưu từ

| Mục | Nội dung |
|---|---|
| Luồng chính | 1. Học viên chạm một từ trong phụ đề. 2. Hệ thống mở thẻ tra nhanh: từ, nút phát âm, IPA, loại từ, nghĩa chính, nghĩa mở rộng. 3. Học viên bấm ★ để lưu từ vào kho từ vựng, hoặc bấm biểu tượng sách để mở từ điển đầy đủ. |
| Hậu điều kiện | Từ được lưu và lên lịch ôn theo spaced repetition |

# 9. Yêu cầu phi chức năng

| Nhóm | Yêu cầu |
|---|---|
| Đa nền tảng | Web, PWA, iOS 16+, Android dùng chung tài khoản và tiến độ |
| Ngoại tuyến tạm thời | Hàng đợi ghi tiến độ trên thiết bị khi mất mạng |
| Quyền riêng tư | YouTube nhúng chế độ nocookie; audio giọng nói không rời thiết bị (app di động) |
| Bản quyền | Chỉ phát qua YouTube nhúng; không tải xuống video |
| Khả dụng | Phím tắt Enter (gửi đáp án, ghi âm); điều chỉnh cỡ chữ; chế độ sáng/tối |
| Chống lạm dụng | Hạn mức thêm video 3 lượt/ngày; giới hạn tần suất; cấm bot thu thập |
| Lưu trữ | Video người dùng tự xoá sau 30 ngày |

# 10. Điểm nổi bật để tham khảo cho dự án Web học IELTS

1. **Một ngữ liệu, nhiều kỹ năng:** cùng một video phục vụ nghe (Subtitles), chính tả (Dictation), nói (Shadowing), hiểu bài (Quiz). Nên thiết kế dữ liệu câu có mốc thời gian làm lõi.
2. **Chống lộ đáp án:** làm mờ phụ đề chưa học ở Dictation, che câu mẫu, nhưng vẫn có gợi ý theo bậc (bản dịch, danh từ riêng, hiện từng từ, hiện cả câu).
3. **Liên kết giữa các chế độ:** Quiz có nút chuyển sang Dictation; giải thích đáp án có nút tua tới đoạn dẫn chứng. Rất phù hợp dạng IELTS Listening.
4. **Nội dung người dùng có kiểm soát chi phí:** hạn mức 3 lượt/ngày, giới hạn 30 phút, tự xoá sau 30 ngày giúp kiểm soát chi phí AI và lưu trữ.
5. **Gợi ý cho IELTS:** có thể bổ sung dạng câu hỏi theo đề IELTS (điền từ, nối, chọn nhiều đáp án), lọc theo band thay vì CEFR, và chế độ nghe một lần như phòng thi.

# 11. Câu hỏi mở

1. Cách chấm Shadowing trên web (điểm theo từ hay theo câu, ngưỡng đạt) chưa kiểm chứng vì cần cấp quyền micro.
2. Số XP cho mỗi câu, mỗi bài Quiz; học lại có được XP không.
3. Tiêu chí duyệt video người dùng vào thư viện chung.
4. Tiến độ "Đã học x%" tính chung cho cả video hay riêng từng chế độ (quan sát: % ở Dictation khớp với "Đã học 6%" ở thư viện, nghiêng về tính theo Dictation).
5. Câu hỏi Quiz do người biên soạn hay AI sinh; video của tôi có Quiz không.

# Phụ lục: Ghi chú khảo sát

- Khi khảo sát, đã làm thử 1 câu Dictation (video "Describing your Hometown") và nộp 1 lượt Quiz (4/5) trên tài khoản người dùng, nên tiến độ video này hiện 6%.
- Không thử thêm video của tôi để tránh tiêu tốn hạn mức trong ngày; không thử ghi âm Shadowing.
