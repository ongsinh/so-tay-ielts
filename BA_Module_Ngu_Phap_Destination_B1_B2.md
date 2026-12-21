---
title: "Đặc tả nghiệp vụ – Module Học ngữ pháp & từ vựng (Destination B1–B2)"
subtitle: "Phiên bản 1.0 – Web học IELTS"
date: "19/12/2026"
---

# 1. Thông tin tài liệu

| Mục | Nội dung |
|---|---|
| Hệ thống | Web học IELTS |
| Module | Học ngữ pháp & từ vựng theo chủ điểm (`/ngu-phap`, `/tu-vung`) |
| Phiên bản | 1.0 |
| Ngày lập | 19/12/2026 |
| Nguồn nội dung | (1) *Destination B1 – Grammar & Vocabulary with Answer Key* (Malcolm Mann, Steve Taylore-Knowles, Macmillan), 42 unit; (2) *Destination B2 – Grammar & Vocabulary with Answer Key* (cùng tác giả, Macmillan 2008), 28 unit |
| Mục đích | Mô tả cấu trúc nội dung, chủ điểm kiến thức, ngân hàng câu hỏi, luồng học, quy tắc chấm, dữ liệu và use case để đội phát triển xây dựng module; kèm bảng đối chiếu chứng minh bao phủ 100% nội dung ngữ pháp và từ vựng của hai cuốn sách |

**Tài liệu liên quan trong thư mục dự án:**

- `BA_Module_Video_Luyen_Tap.md`: tài liệu nghiệp vụ module Video (cùng quy ước trình bày, dùng chung khái niệm XP, chuỗi ngày, kho từ vựng).
- `design-system/` (`Design_System_IELTS.md`, `tokens.css`, `components.css`): toàn bộ màn hình trong tài liệu này dùng các component đã có (`.btn`, `.option`, `.tabs`, `.progress`, `.badge`, `.toggle`, `.dialog`, `.toast`).

**Quy ước nhãn:**

- **[SÁCH]** Nội dung lấy trực tiếp từ sách (quy tắc, danh sách từ, dạng bài).
- **[ĐX]** Đề xuất nghiệp vụ cho hệ thống web, không có trong sách.
- Mã chủ điểm ngữ pháp: `G01`…`G25`. Mã chủ đề từ vựng: `V1-xx` (sách B1), `V2-xx` (sách B2). Mã dạng câu hỏi: `Q01`…`Q18`.
- Tham chiếu sách viết dạng `B1-U4` (Destination B1, Unit 4), `B2-R7` (B2, Review 7), `B1-PT2` (B1, Progress Test 2), `B2-RT3` (B2, Revision Test 3 – phần đề photocopy cuối sách).

**Ghi chú về nguồn và bản quyền (cần chủ dự án quyết định):**

- Hai file PDF là bản scan dạng ảnh. Nội dung trong tài liệu này được trích bằng OCR rồi biên tập lại; quy tắc ngữ pháp được diễn giải bằng tiếng Việt, ví dụ minh hoạ và câu hỏi mẫu trong tài liệu là **câu tự soạn theo đúng dạng bài của sách**, không chép nguyên văn bài tập của sách.
- Sách ghi rõ "All rights reserved" (Macmillan); chỉ các trang đề kiểm tra cuối sách được phép photocopy cho mục đích lớp học. Nếu web dùng công khai hoặc thương mại, việc đưa nguyên văn bài tập và đáp án của sách lên hệ thống cần xin phép nhà xuất bản. Tài liệu này vì vậy thiết kế ngân hàng câu hỏi theo hướng: bám sát 100% điểm kiến thức, danh sách từ và dạng bài của sách (Phụ lục A, B), còn nội dung câu hỏi do đội nội dung soạn mới hoặc nhập từ sách khi đã có quyền sử dụng (xem mục 14).

# 2. Tổng quan module

## 2.1 Mục tiêu nghiệp vụ

Cung cấp lộ trình học ngữ pháp và từ vựng nền tảng cho người học IELTS trình độ B1 → B2 (tương đương band 4.0–6.5), tổ chức theo **chủ điểm ngữ pháp** thay vì theo thứ tự trang sách, để người học:

1. Học lý thuyết từng điểm ngữ pháp bằng tiếng Việt, có bảng cấu trúc, ví dụ, lỗi thường gặp.
2. Luyện tập ngay sau mỗi điểm kiến thức bằng các dạng bài giống sách (trắc nghiệm, điền từ, viết lại câu, biến đổi từ, tìm lỗi…), được chấm tự động và có giải thích.
3. Học từ vựng theo 28 chủ đề với đủ 5 lớp kiến thức của sách: từ vựng chủ đề, cụm động từ, cụm giới từ/collocation, mẫu kết hợp từ (word patterns), cấu tạo từ (word formation); ôn bằng flashcard và trắc nghiệm.
4. Ôn tập tổng hợp (Review), kiểm tra tiến độ (Progress Test) và theo dõi mức độ nắm vững từng chủ điểm.
5. Liên kết kết quả với kỹ năng IELTS: tiêu chí *Grammatical Range & Accuracy* và *Lexical Resource* trong Writing/Speaking.

## 2.2 Quy mô nội dung nguồn [SÁCH]

| Hạng mục | Destination B1 | Destination B2 | Tổng |
|---|---|---|---|
| Unit ngữ pháp | 28 | 14 | 42 |
| Unit từ vựng | 14 | 14 | 28 |
| Review (2 trang) | 14 (sau mỗi 3 unit) | 14 (sau mỗi 2 unit) | 28 |
| Progress Test (4 trang) | 2 (sau unit 21 và 42) | 2 (sau unit 14 và 28) | 4 |
| Revision Test photocopy | 7 (mỗi đề 6 unit) | 7 (mỗi đề 4 unit) | 14 |
| Phần tham khảo | Động từ bất quy tắc, dạng hiện tại bất quy tắc, glossary từ vựng chủ đề, phrasal verbs, prepositional phrases, word patterns, word formation | Động từ bất quy tắc, động từ + to V/V-ing đổi nghĩa, mẫu động từ tường thuật, glossary, phrasal verbs, phrases & collocations, word patterns, word formation, khác biệt Anh–Mỹ | |
| Đáp án | Có (Answer Key cuối sách) | Có | |

Sau khi gộp các unit trùng chủ điểm giữa hai cuốn, module có **25 chủ điểm ngữ pháp** (G01–G25) và **28 chủ đề từ vựng** (V1-01…V1-14, V2-01…V2-14).

## 2.3 Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Lộ trình B1, B2 và lộ trình theo chủ điểm (gộp B1 + B2) | Kỹ năng Reading/Listening/Writing/Speaking đầy đủ (module riêng) |
| Bài học lý thuyết từng điểm kiến thức | Chấm bài viết tự do bằng giáo viên |
| Ngân hàng câu hỏi 18 dạng, chấm tự động | Thanh toán, gói học (module riêng) |
| Review, Progress Test, kiểm tra xếp lớp đầu vào | Lớp học trực tuyến có giáo viên |
| Từ vựng 28 chủ đề, flashcard, ôn lặp lại ngắt quãng | Từ điển đầy đủ (dùng module Từ điển hiện có) |
| Sổ lỗi sai, thống kê mức độ nắm vững | |
| Công cụ quản trị nội dung (CMS) để nhập/duyệt câu hỏi | |

## 2.4 Liên kết với module khác

- **Từ điển / Kho từ của tôi:** mọi từ trong bài học và câu hỏi chạm vào được để tra nhanh và lưu (giống module Video). Từ lưu từ module này gắn nhãn chủ đề `V*-xx`.
- **XP, chuỗi ngày, bảng xếp hạng:** hoàn thành bài học, bài luyện, review cộng XP theo quy tắc ở mục 8.
- **Writing/Speaking:** sau khi chấm bài viết, lỗi ngữ pháp được gắn mã chủ điểm `Gxx` và gợi ý bài học tương ứng [ĐX].
- **Video luyện tập:** chế độ Quiz của video có thể gắn thẻ chủ điểm ngữ pháp để gợi ý video minh hoạ [ĐX].

# 3. Tác nhân

| Tác nhân | Mô tả |
|---|---|
| Khách | Xem danh mục chủ điểm và bài học mẫu đầu tiên của mỗi lộ trình; muốn luyện tập phải đăng nhập. |
| Học viên | Học bài, làm bài luyện, review, test; xem tiến độ, sổ lỗi sai, ôn từ vựng. |
| Biên tập viên nội dung | Soạn/nhập lý thuyết, câu hỏi, đáp án, giải thích; gắn mã chủ điểm, mã tham chiếu sách, độ khó. |
| Người duyệt nội dung | Kiểm tra và xuất bản nội dung; xử lý báo lỗi câu hỏi từ học viên. |
| Quản trị hệ thống | Cấu hình lộ trình, ngưỡng đạt, XP, phân quyền. |
| Hệ thống chấm | Chấm tự động theo quy tắc mục 7.3; ghi nhận lỗi theo điểm kiến thức. |

# 4. Cấu trúc nội dung

## 4.1 Mô hình phân cấp

```
Lộ trình (Track)                 B1 | B2 | Theo chủ điểm (B1→B2)
 └─ Chủ điểm ngữ pháp (Topic)     G01…G25          | Chủ đề từ vựng V1-01…V2-14
     └─ Bài học (Lesson)          = 1 unit sách     | = 1 unit từ vựng
         └─ Điểm kiến thức (KP)   vd: G01.3 "Động từ trạng thái"
             └─ Bài luyện (Exercise) = 1 bài A/B/C… trong sách
                 └─ Câu hỏi (Item)  = 1 câu đánh số trong bài
 └─ Review / Progress Test / Revision Test (gắn với nhiều bài học)
```

- Mỗi **bài học** tương ứng đúng một unit của sách, giữ mã tham chiếu `B1-Uxx` / `B2-Uxx` để đối soát.
- Mỗi **chủ điểm** gom các bài học cùng nội dung của cả hai cuốn, sắp theo độ khó: phần B1 trước, phần B2 nâng cao sau. Ví dụ G19 Câu điều kiện = B1-U28 (loại 0, 1, 2) → B1-U29 (loại 3) → B2-U9 (hỗn hợp, đảo ngữ, unless/in case/provided).
- Mỗi **điểm kiến thức** là đơn vị nhỏ nhất để thống kê mức nắm vững; mọi câu hỏi phải gắn ít nhất một KP.

## 4.2 Ba cách đi lộ trình [ĐX]

| Lộ trình | Thứ tự | Đối tượng |
|---|---|---|
| Theo sách B1 | B1-U1 → U42, xen Review sau mỗi 3 unit, Progress Test sau U21, U42 | Người mất gốc, mục tiêu band 4.5–5.5 |
| Theo sách B2 | B2-U1 → U28, Review sau mỗi 2 unit, Progress Test sau U14, U28 | Người đã vững B1, mục tiêu band 5.5–6.5 |
| Theo chủ điểm | G01 → G25, mỗi chủ điểm học phần B1 rồi B2; từ vựng học song song | Người học muốn lấp lỗ hổng cụ thể |

Kiểm tra xếp lớp đầu vào (30 câu, rút từ ngân hàng câu hỏi cả hai cuốn) gợi ý lộ trình và đánh dấu "đã nắm" các chủ điểm học viên làm đúng ≥ 80%.

## 4.3 Cấu trúc một bài học ngữ pháp [ĐX dựa trên bố cục sách]

Sách trình bày mỗi unit ngữ pháp gồm bảng lý thuyết (Form – Use – Example), hộp *Watch out!* (lỗi dễ mắc), *Helpful hints* (từ tín hiệu), rồi các bài tập tăng dần độ khó theo đúng thứ tự điểm kiến thức. Bài học trên web giữ nguyên logic đó:

1. **Mục tiêu bài** (2–3 dòng) và liên hệ IELTS.
2. **Lý thuyết theo từng KP**: bảng cấu trúc (khẳng định/phủ định/nghi vấn), cách dùng, ví dụ song ngữ, từ tín hiệu.
3. **Chú ý / lỗi thường gặp**: câu đúng ✓ và câu sai ✗ (tương ứng *Watch out!*).
4. **Kiểm tra nhanh** sau mỗi KP: 3–5 câu `Q01`/`Q02`.
5. **Luyện tập**: các bài theo thứ tự sách (A, B, C…), chấm từng câu.
6. **Tổng kết**: điểm, KP còn yếu, nút "Ôn lại câu sai", gợi ý bài tiếp theo.

## 4.4 Cấu trúc một bài học từ vựng [SÁCH]

Mỗi unit từ vựng của sách có bảng trình bày gồm 5 phần và các bài tập theo từng phần:

| Phần | B1 | B2 |
|---|---|---|
| Từ vựng chủ đề | Topic vocabulary (~30 từ, có loại từ) | Topic vocabulary **in contrast** (các nhóm từ dễ nhầm, vd *voyage / journey / trip / travel / excursion*) |
| Cụm động từ | Phrasal verbs (8 cụm, có nghĩa) | Phrasal verbs (12–16 cụm, có nghĩa) |
| Cụm cố định | Prepositional phrases (5–7 cụm) | Phrases and collocations (12–16 từ khoá, mỗi từ nhiều collocation) |
| Mẫu kết hợp | Word patterns (tính từ/động từ/danh từ + giới từ) | Word patterns (+ giới từ, to V, V-ing, that…) |
| Cấu tạo từ | Word formation (10 từ gốc) | Word formation (15–20 từ gốc) |

Trên web mỗi phần là một **tab** trong bài học; mỗi mục từ có thẻ flashcard (từ, loại từ, nghĩa tiếng Việt, ví dụ, phát âm) và được đưa vào hàng đợi ôn tập.


# 5. Danh mục chủ điểm ngữ pháp

## 5.1 Bảng tổng hợp 25 chủ điểm

| Mã | Chủ điểm | Unit B1 | Unit B2 | Số KP |
|---|---|---|---|---|
| G01 | Thì hiện tại đơn, hiện tại tiếp diễn, động từ trạng thái | U1 | U1 | 5 |
| G02 | Hiện tại hoàn thành đơn & tiếp diễn | U4 | U1 | 4 |
| G03 | Thì quá khứ, quá khứ hoàn thành, used to, would, be/get used to | U2, U5 | U3 | 7 |
| G04 | Diễn đạt tương lai, thì hiện tại trong mệnh đề thời gian | U7, U40 (phần 1) | U5 | 7 |
| G05 | Giới từ chỉ thời gian và nơi chốn | U8 | U5 | 4 |
| G06 | Câu bị động | U10, U11 | U15 | 5 |
| G07 | Thể sai khiến (have/get sth done) | U41 | U15 | 3 |
| G08 | Tân ngữ trực tiếp và gián tiếp | U34 | U15 | 3 |
| G09 | Danh từ đếm được/không đếm được, lượng từ | U13 | U7 | 4 |
| G10 | Mạo từ a/an/the/zero | U14 | U7 | 5 |
| G11 | Đại từ, từ hạn định sở hữu, sở hữu cách | U16 | U27 (phần 2) | 5 |
| G12 | Mệnh đề quan hệ và phân từ | U17 | U23 | 5 |
| G13 | Động từ khuyết thiếu 1: khả năng, xin phép, lời khuyên | U19 | U13 | 4 |
| G14 | Động từ khuyết thiếu 2: bắt buộc, cần thiết, mức độ chắc chắn | U20 | U13 | 3 |
| G15 | Động từ khuyết thiếu + hoàn thành (modal perfect), phê phán | U22 | U13 | 4 |
| G16 | Câu hỏi, câu hỏi đuôi, câu hỏi gián tiếp | U23 | U19 | 4 |
| G17 | So/such … that, too/enough | U25 | U11 | 3 |
| G18 | So sánh hơn và so sánh nhất | U26 | U11 | 3 |
| G19 | Câu điều kiện và unless/in case/provided | U28, U29, U40 (unless) | U9 | 7 |
| G20 | Câu tường thuật, câu hỏi/mệnh lệnh tường thuật, động từ tường thuật | U31, U32 | U21 | 5 |
| G21 | Wish, if only, quá khứ giả định (unreal past) | U35 | U25 (phần 1) | 3 |
| G22 | V-ing hay to V; prefer, would rather, had better; mục đích | U37 | U17 | 6 |
| G23 | Both/either/neither; so/neither/nor + trợ động từ | U38 | U27 (đảo ngữ trả lời ngắn) | 3 |
| G24 | Liên từ: tương phản và thời gian | U40 | U25 (phần 2) | 4 |
| G25 | Đảo ngữ | – | U27 (phần 1) | 2 |

Tổng: 28/28 unit ngữ pháp B1 và 14/14 unit ngữ pháp B2 được gán chủ điểm (đối chiếu chi tiết ở Phụ lục A).

## 5.2 Quy ước mô tả mỗi chủ điểm

Mỗi chủ điểm dưới đây gồm: nguồn; danh sách điểm kiến thức (KP) với cấu trúc, cách dùng; lỗi thường gặp (✗ → ✓); từ tín hiệu; dạng bài trong sách (chi tiết theo unit ở Phụ lục B); câu hỏi mẫu (tự soạn, có đáp án); liên hệ IELTS. Nội dung KP là phần lý thuyết biên tập viên phải đưa đủ vào bài học.

---

## G01. Thì hiện tại đơn, hiện tại tiếp diễn, động từ trạng thái

**Nguồn:** B1-U1 (tr. 6–8); B2-U1 (tr. 6–11, phần hiện tại). **Mục tiêu:** phân biệt hành động thường xuyên/cố định với hành động đang diễn ra/tạm thời; không dùng tiếp diễn với động từ trạng thái.

| KP | Nội dung | Cấp |
|---|---|---|
| G01.1 | **Hiện tại đơn** – cấu trúc: S + V(s/es); phủ định *don't/doesn't + V*; nghi vấn *Do/Does + S + V?*. Dùng cho: thói quen hiện tại, tình huống lâu dài, trạng thái, sự thật hiển nhiên, tần suất. *be* và *have* có dạng bất quy tắc. | B1 |
| G01.2 | Trạng từ tần suất (*always, usually, often, sometimes, rarely, never*) đứng **trước động từ thường, sau *be***; cụm *every Monday, once/twice a week, three times a month*. B2: dùng *do/does* trong câu khẳng định để nhấn mạnh (*I do like going by bus*). | B1, B2 |
| G01.3 | **Hiện tại tiếp diễn** – *am/is/are + V-ing*. Dùng cho: hành động đang xảy ra, tình huống tạm thời, chuỗi hành động tạm thời, tình huống đang thay đổi/phát triển (*are becoming increasingly popular*), thói quen gây khó chịu với *always*. Từ tín hiệu: *now, right now, at the moment, today, this week/month*. | B1, B2 |
| G01.4 | **Động từ trạng thái** không dùng tiếp diễn: suy nghĩ (*believe, imagine, know, mean, think, understand*), tồn tại (*be, exist*), cảm xúc (*hate, like, love, need, prefer, want*), giác quan (*hear, see, smell, sound, taste*), vẻ ngoài (*appear, look, resemble, seem*), sở hữu/quan hệ (*belong to, consist of, have, include, involve, own*). | B1, B2 |
| G01.5 | Động từ vừa trạng thái vừa hành động tuỳ nghĩa: *have* (sở hữu ↔ ăn uống), *think* (cho rằng ↔ đang suy nghĩ), *see, smell, taste, look, be, imagine*. | B1, B2 |

**Lỗi thường gặp:** ✗ *I am liking reading books.* → ✓ *I like reading books.* · ✗ *I am usually buying a ticket each week.* → ✓ *I usually buy…* · ✗ *He is often late* đặt sai vị trí trạng từ (*He often is late*).

**Câu hỏi mẫu:**

1. `Q01` Chọn: *Listen! Someone **knocks / is knocking** at the door.* → **is knocking** (hành động đang xảy ra, có "Listen!").
2. `Q04` Điền dạng đúng: *This soup ______ (taste) delicious.* → **tastes** (động từ trạng thái, giác quan).
3. `Q11` Sửa lỗi: *My brother always is borrowing my charger without asking.* → **is always borrowing** (trạng từ đứng sau *be*, thói quen gây khó chịu).
4. `Q02` *More and more students ______ online courses these days.* A take B are taking C have taken D took → **B** (tình huống đang thay đổi).

**Liên hệ IELTS:** Writing Task 1 (mô tả quy trình dùng hiện tại đơn), Speaking Part 1 (thói quen, sở thích).

---

## G02. Hiện tại hoàn thành đơn và tiếp diễn

**Nguồn:** B1-U4 (tr. 18–20); B2-U1 (tr. 6–11, phần hoàn thành).

| KP | Nội dung | Cấp |
|---|---|---|
| G02.1 | **HTHT đơn** – *have/has + V3*. Dùng cho: tình huống bắt đầu trong quá khứ và còn đúng đến nay; hành động đã xong ở thời điểm không nêu; hành động đã xong mà kết quả quan trọng ở hiện tại; chuỗi hành động kéo dài đến nay (B2). | B1, B2 |
| G02.2 | Từ tín hiệu: *for, since, just, already, yet, ever, never, It's the first/second time…* (luôn đi với HTHT). Không dùng HTHT khi nói rõ thời điểm quá khứ (*yesterday, last night*) → dùng quá khứ đơn. Anh–Mỹ: người Mỹ hay dùng quá khứ đơn với *already/just*; *gotten* (Mỹ) / *got* (Anh). | B1, B2 |
| G02.3 | **HTHT tiếp diễn** – *have/has been + V-ing*. Dùng cho: hành động kéo dài đến hiện tại hoặc vừa dừng và còn dấu hiệu (*I'm out of breath because I've been running*). Tín hiệu: *for, since, just, all day/week*. Không dùng với *ever/never*. | B1, B2 |
| G02.4 | So sánh: HTHT đơn nhấn **kết quả** (đã xong: *She's written an article*), HTHT tiếp diễn nhấn **quá trình/thời lượng** (chưa xong: *She's been writing an article*). Có trường hợp hai thì gần như cùng nghĩa (*I have worked / have been working here for four years*). | B1, B2 |

**Lỗi thường gặp:** ✗ *I have done my homework last night.* → ✓ *I did…* · ✗ *Have you ever been flying in a helicopter?* → ✓ *Have you ever flown…?*

**Câu hỏi mẫu:**

1. `Q01` *I **have read / have been reading** this novel, but I haven't finished it yet.* → **have been reading**.
2. `Q08` Viết lại với từ khoá: *I started learning Korean three years ago.* **FOR** → *I ______ three years.* → **have been learning Korean for**.
3. `Q02` *It's the first time I ______ a presentation in English.* A give B gave C have given D am giving → **C**.

**Liên hệ IELTS:** Speaking Part 1/2 (trải nghiệm: *Have you ever…?*), Writing Task 2 (xu hướng gần đây).

---

## G03. Thì quá khứ, quá khứ hoàn thành, used to, would, be/get used to

**Nguồn:** B1-U2 (tr. 9–11), B1-U5 (tr. 21–23); B2-U3 (tr. 18–23).

| KP | Nội dung | Cấp |
|---|---|---|
| G03.1 | **Quá khứ đơn** – V2/V-ed; *did/didn't + V*. Dùng cho: hành động đã xong, hành động lặp lại trong quá khứ, thói quen/tình huống lâu dài trong quá khứ, sự thật về quá khứ, các sự kiện chính trong câu chuyện. Tín hiệu: *yesterday, last week, in 2001, … ago*. B2: *did* nhấn mạnh (*We did get into the final*). | B1, B2 |
| G03.2 | **Quá khứ tiếp diễn** – *was/were + V-ing*. Dùng cho: hành động đang diễn ra tại một thời điểm quá khứ, hai hành động song song (*while*), bối cảnh câu chuyện, tình huống tạm thời trong quá khứ, thói quen gây khó chịu với *always* (B2). Hành động ngắn xen vào hành động đang diễn ra: QKĐ + QKTD (*The phone rang while I was watching TV*). Không dùng QKTD cho hành động lặp lại. | B1, B2 |
| G03.3 | **Quá khứ hoàn thành đơn** – *had + V3*: hành động/trạng thái xảy ra trước một thời điểm quá khứ; kết quả quan trọng tại thời điểm quá khứ. Tín hiệu: *by, by the time, before, after, just, when, already*. Đổi nghĩa: *The lesson started when I arrived* ≠ *The lesson had started when I arrived*. B2: sau khi đã dùng QKHT một lần có thể chuyển về QKĐ; *It was the first time I'd…*. | B1, B2 |
| G03.4 | **Quá khứ hoàn thành tiếp diễn** – *had been + V-ing*: hành động kéo dài đến hoặc vừa dừng trước một thời điểm quá khứ; nhấn quá trình (so với QKHT đơn nhấn kết quả). Tín hiệu: *for, since, before, all day*. | B1, B2 |
| G03.5 | **used to + V**: thói quen và trạng thái trong quá khứ xa (nay không còn). Phủ định *didn't use to / never used to / used not to*; nghi vấn *Did … use to…?* | B1, B2 |
| G03.6 | **would + V**: thói quen lặp lại trong quá khứ xa; **không** dùng cho trạng thái (✗ *We would have a house by the sea*); ít dùng ở phủ định/nghi vấn (có *would never*). | B2 |
| G03.7 | **be used to + V-ing/N** (đã quen) và **get used to + V-ing/N** (đang dần quen) – phân biệt với *used to + V*. | B2 |

**Câu hỏi mẫu:**

1. `Q04` *When I arrived at the cinema, the film ______ (already/start).* → **had already started**.
2. `Q01` *When I was a child, we **used to / would** live in a small village.* → **used to** (trạng thái).
3. `Q08` *Living alone isn't strange to me any more.* **USED** → *I ______ alone.* → **am/'m used to living**.
4. `Q10` Tìm từ thừa: *While we were walking home, it was started to rain.* → **was**.

**Liên hệ IELTS:** Speaking Part 2 (kể chuyện quá khứ), Part 3 (so sánh xưa – nay với *used to*).

---

## G04. Diễn đạt tương lai; thì hiện tại trong mệnh đề thời gian

**Nguồn:** B1-U7 (tr. 30–32), B1-U40 (tr. 166, phần mệnh đề thời gian); B2-U5 (tr. 30–35).

| KP | Nội dung | Cấp |
|---|---|---|
| G04.1 | **Hiện tại tiếp diễn** cho kế hoạch đã sắp xếp (*We're driving to Berlin this weekend*). Không dùng cho dự định chưa sắp xếp hay dự đoán. | B1, B2 |
| G04.2 | **will + V**: sự thật về tương lai, dự đoán (không dựa vào bằng chứng), lời đề nghị/yêu cầu, quyết định tức thời, phần lớn câu điều kiện loại 1. Câu hỏi đề nghị với *I/we* dùng **Shall** (*Shall I drive you?*). Không dùng *will* cho kế hoạch đã sắp xếp. | B1, B2 |
| G04.3 | **be going to + V**: dự định, dự đoán có bằng chứng hiện tại, sự thật tương lai. B2: *will* trang trọng hơn *be going to*; *be going to* nhấn mạnh dự định đã có từ trước. | B1, B2 |
| G04.4 | **Hiện tại đơn** cho lịch trình, sự kiện cố định (*My plane leaves at six*). | B1, B2 |
| G04.5 | **Tương lai hoàn thành** *will have + V3* (xong trước một mốc tương lai, thường với *by*); **tương lai tiếp diễn** *will be + V-ing* (đang diễn ra tại một thời điểm tương lai; thói quen ở tương lai); **tương lai hoàn thành tiếp diễn** *will have been + V-ing* (kéo dài đến mốc tương lai). | B2 |
| G04.6 | **Mệnh đề thời gian:** sau *when, as soon as, before, after, until/till, while, once* dùng thì hiện tại (đơn/tiếp diễn/hoàn thành) để nói về tương lai, **không** dùng *will/be going to*. Mệnh đề thời gian có thể đứng đầu câu (có dấu phẩy). | B1, B2 |
| G04.7 | Anh–Mỹ: *on Monday* (Anh) / *Monday* (Mỹ); *from Monday to Friday* / *Monday through Friday*. | B2 |

**Câu hỏi mẫu:**

1. `Q01` *Look at those dark clouds! It **will / is going to** rain.* → **is going to** (bằng chứng).
2. `Q04` *I'll call you as soon as I ______ (get) the results.* → **get / have got**.
3. `Q02` *By the end of this year, I ______ my IELTS course.* A will finish B will have finished C am finishing D finish → **B**.
4. `Q06` Điền *will* hoặc *shall*: *______ we meet outside the library at 7?* → **Shall**.

**Liên hệ IELTS:** Writing Task 1 (dự báo số liệu: *is expected to / will have reached*), Speaking Part 1 (kế hoạch).

---

## G05. Giới từ chỉ thời gian và nơi chốn

**Nguồn:** B1-U8 (tr. 33–35); B2-U5 (tr. 31, phần giới từ).

| KP | Nội dung | Cấp |
|---|---|---|
| G05.1 | **in** – thời gian: tháng, năm, mùa, buổi trong ngày, *in a minute/an hour, in the future, in the middle (of)*; nơi chốn: thành phố, quốc gia, châu lục, khu vực, bên trong vật/phòng/toà nhà. | B1 |
| G05.2 | **on** – thời gian: thứ, ngày, *on my birthday, on Monday morning*; nơi chốn: đảo, trang sách, bề mặt, *on top of, on the beach, on the left/right*. | B1 |
| G05.3 | **at** – thời gian: giờ, kỳ nghỉ (*at Christmas*), *at the moment, at night, at the weekend*; nơi chốn: địa điểm cụ thể, địa chỉ, toà nhà khi nói về hoạt động (*at the cinema*), *at the top/bottom, at the door*. Không dùng giới từ với *tomorrow, yesterday, next/last week*. Động từ chuyển động dùng *to*. *in* cho khu vực rộng bao quanh, *at* cho điểm trên hành trình. | B1 |
| G05.4 | Mở rộng B2: *(from) Monday to Friday, in/on time, just in time for, in the beginning/end, at the beginning/end of, at the age of*; nơi chốn: *arrive in* (thành phố/nước) vs *arrive at* (toà nhà), *in/on/at the corner, next to/beside/by, at/on the front/back of, in front of/behind, towards, between, opposite*. | B2 |

**Câu hỏi mẫu:** `Q06` *I'll see you ______ Monday morning.* → **on** · `Q06` *We arrived ______ the airport two hours early.* → **at** · `Q01` *The train was **in / on** time, so we didn't miss the start.* → **on**.

---

## G06. Câu bị động

**Nguồn:** B1-U10 (tr. 42–44), B1-U11 (tr. 45–47); B2-U15 (tr. 94–99, phần bị động).

| KP | Nội dung | Cấp |
|---|---|---|
| G06.1 | Cấu trúc *be* (chia theo thì) + V3. Cách chuyển: tân ngữ câu chủ động thành chủ ngữ; chia *be* đúng thì của động từ chủ động; thêm V3; giữ tiểu từ của cụm động từ (*The glass was picked up*). | B1 |
| G06.2 | Bị động ở mọi thì và dạng: hiện tại đơn/tiếp diễn, quá khứ đơn/tiếp diễn, HTHT, QKHT, *will*, *be going to*, tương lai hoàn thành, modal (*should be done*), modal + hoàn thành (*should have been delivered*), danh động từ (*being told*). Thường không dùng bị động ở các thì hoàn thành tiếp diễn/tương lai tiếp diễn. | B1, B2 |
| G06.3 | Khi nào dùng: không biết/không cần/hiển nhiên ai làm; nhấn thông tin mới. **by** + người làm (chỉ khi quan trọng); **with** + công cụ (*stirred with a spoon*). Một số động từ không dùng bị động: nội động từ (*appear, die*), *have, let, lack*. | B1, B2 |
| G06.4 | **Bị động khách quan** (impersonal passive): *It is said/believed/thought that…* và *He is said/believed to be / to have been / to have been doing…* với *think, believe, claim, say, estimate, suggest*. | B2 |
| G06.5 | Bị động với động từ hai tân ngữ: *Jill was given some flowers / Some flowers were given to Jill* (liên kết G08). | B1, B2 |

**Câu hỏi mẫu:**

1. `Q04` *The new bridge ______ (build) at the moment.* → **is being built**.
2. `Q08` *People believe that the castle was built in 1200.* **BELIEVED** → *The castle ______ in 1200.* → **is believed to have been built**.
3. `Q06` Điền *by/with*: *The letter was written ______ a fountain pen.* → **with**.

**Liên hệ IELTS:** Writing Task 1 dạng quy trình (process) bắt buộc dùng bị động; Task 2 văn phong học thuật.

---

## G07. Thể sai khiến (causative)

**Nguồn:** B1-U41 (tr. 169–171); B2-U15 (tr. 95).

| KP | Nội dung | Cấp |
|---|---|---|
| G07.1 | *have + tân ngữ + V3*: nhờ/thuê người khác làm (*She has her car cleaned once a month*), dùng được ở mọi thì, modal, *be going to*, V-ing; thường không dùng ở các thì hoàn thành tiếp diễn. Thêm *by* để nêu người làm. Câu hỏi: V3 vẫn đứng sau tân ngữ (✗ *Did you have delivered the furniture?*). | B1 |
| G07.2 | *get + tân ngữ + V3* thân mật hơn *have*. Diễn tả việc không mong muốn xảy ra với mình (*We had our car stolen*). | B1, B2 |
| G07.3 | *get sb to do* / *have sb do* khi muốn nêu người được nhờ. | B2 |

**Câu hỏi mẫu:** `Q08` *A mechanic is repairing my motorbike.* **HAVING** → *I ______ by a mechanic.* → **am having my motorbike repaired** · `Q11` *I had cut my hair yesterday.* (ý: đi cắt tóc) → **had my hair cut**.

---

## G08. Tân ngữ trực tiếp và gián tiếp

**Nguồn:** B1-U34 (tr. 142–144); B2-U15 (tr. 95, phần cuối).

| KP | Nội dung | Cấp |
|---|---|---|
| G08.1 | Nội động từ không cần tân ngữ: *fall down, get up, grow, happen, laugh, run away, sit down, sleep, speak, stand up, walk, work*. Ngoại động từ cần tân ngữ: *borrow, close, draw, drink, drive, eat, have, invite, open, paint, pick up, plant*. | B1 |
| G08.2 | Động từ hai tân ngữ: S + V + IO + DO (*gave Jill some flowers*) hoặc S + V + DO + to/for + IO (*gave some flowers to Jill*, *bought an umbrella for George*). Động từ: *bring, buy, cost, get, give, lend, make, offer, owe, pass, pay, read, send, show, sing, take, teach, tell, throw, write*. | B1, B2 |
| G08.3 | Không dùng giới từ khi IO đứng trước DO (✗ *gave to Jill some flowers*); bị động với hai tân ngữ (G06.5). | B1 |

**Câu hỏi mẫu:** `Q10` *Could you pass to me the salt, please?* → **to** · `Q06` *I bought a scarf ______ my mother.* → **for**.

---

## G09. Danh từ đếm được/không đếm được, lượng từ

**Nguồn:** B1-U13 (tr. 54–56); B2-U7 (tr. 42–47, phần danh từ và lượng từ).

| KP | Nội dung | Cấp |
|---|---|---|
| G09.1 | Danh từ đếm được: có số ít/số nhiều; số nhiều bất quy tắc (*child–children, person–people, foot–feet, tooth–teeth, man–men, woman–women*). Đi với *a/an, many, a few, one, two…* | B1 |
| G09.2 | Danh từ không đếm được: không có số nhiều, động từ số ít (*advice, bread, fruit, furniture, hair, homework, information, knowledge, luggage, money, news, paper, rice, work, coffee, glass*). Đi với *a little, much, a bit of, a piece of*. Một số danh từ số nhiều đi với động từ số nhiều: *clothes, jeans, trousers, scissors, spectacles, groceries*. | B1, B2 |
| G09.3 | Danh từ đổi nghĩa đếm được/không đếm được: *paper* (giấy) / *a paper* (tờ báo); *glass* (thuỷ tinh) / *a glass* (cái cốc). | B1, B2 |
| G09.4 | Lượng từ: *some/any* (any trong câu hỏi và phủ định), *a lot of / lots of* (cả hai loại, câu khẳng định), *many/much* (câu hỏi, phủ định), *a few* (= một vài, đếm được) vs *few* (= ít, không nhiều), *a little* vs *little*; *only a few / only a little*. | B1, B2 |

**Câu hỏi mẫu:** `Q11` *Can you give me some informations about the course?* → **information** · `Q01` *There are **few / a few** people I trust, so I rarely share secrets.* → **few** · `Q02` *How ______ luggage are you taking?* A many B much C few D a few → **B**.

---

## G10. Mạo từ

**Nguồn:** B1-U14 (tr. 57–59); B2-U7 (tr. 42–47, phần mạo từ).

| KP | Nội dung | Cấp |
|---|---|---|
| G10.1 | **a/an**: danh từ đếm được số ít, không xác định hoặc nhắc lần đầu. Chọn *a/an* theo **âm** không theo chữ: *an honest person, an hour, a euro, a uniform, a unique experience*. | B1, B2 |
| G10.2 | **the**: danh từ xác định (số ít, số nhiều, không đếm được); nói chung về một loại phát minh (*The radio seemed amazing*); vật duy nhất (*the sun, the moon, the sky, the world, the North Pole*). Cách đọc /ðə/ trước phụ âm, /ðiː/ trước nguyên âm. | B1, B2 |
| G10.3 | **Không mạo từ** (zero article): danh từ số nhiều/không đếm được nói chung (*Prices have gone up; News travels fast*). | B1, B2 |
| G10.4 | Quy tắc theo nhóm – Nơi chốn: *the* với biển, sông, dãy núi, vùng, một số nước (*the USA, the UK*), quần đảo (*the Cyclades*), *the Earth, the Arctic*; không mạo từ với thành phố, phần lớn quốc gia, châu lục, đường phố, hành tinh, ngọn núi đơn (*Mount Everest*), hồ (*Lake Superior*), đảo đơn. Người: *the Queen, the president, the French* vs *become president, he's French*. Thời gian: *in the 1990s, in the morning* vs *in 2008, on Friday, at night*. | B1, B2 |
| G10.5 | Cụm cố định – Giải trí/thể thao: *on the radio, play the guitar, go to the cinema* vs *listen to music, on TV, play tennis*. Tổ chức: *the army, the police*. Giáo dục: *go to school* (học sinh) vs *go to the school* (khách). Đi lại: *take a taxi, on the bus, on foot, go home, by bus*. Sức khoẻ: *have a cold/headache*, *have (the) flu*, *have toothache*. Công trình công cộng: *go to hospital/prison/church* (bệnh nhân/tù nhân/người đi lễ) vs *go to the hospital* (khách); *have a job, work as a…, go to work*. | B1, B2 |

**Câu hỏi mẫu:** `Q06` Điền mạo từ hoặc "–": *She works as ___ engineer in ___ Netherlands.* → **an; the** · `Q02` *My grandfather is in ___ hospital after his operation.* A a B an C the D – → **D**.

**Liên hệ IELTS:** lỗi mạo từ là lỗi phổ biến nhất của người Việt trong Writing.

---

## G11. Đại từ, từ hạn định sở hữu, sở hữu cách

**Nguồn:** B1-U16 (tr. 66–68); B2-U27 (tr. 167, phần sở hữu).

| KP | Nội dung | Cấp |
|---|---|---|
| G11.1 | Đại từ chủ ngữ (*I, you, he, she, it, we, they*) và tân ngữ (*me, you, him, her, it, us, them*). | B1 |
| G11.2 | Từ hạn định sở hữu (*my, your, his, her, its, our, their*) luôn đi kèm danh từ; đại từ sở hữu (*mine, yours, his, hers, ours, theirs*) đứng một mình, không có dạng cho *it*. *its* ≠ *it's*. Đại từ sở hữu sau *of*: *a colleague of mine*. Không có dấu nháy trong đại từ sở hữu. | B1, B2 |
| G11.3 | Đại từ phản thân (*myself … themselves*): chủ ngữ và tân ngữ trùng nhau; nhấn mạnh người làm (*I did it myself*). | B1 |
| G11.4 | **Sở hữu cách** *'s* (danh từ số ít, tên riêng, số nhiều bất quy tắc: *women's*) và *s'* (số nhiều có -s: *workers'*); tên riêng tận cùng -s (*Charles's / Charles'*); họ số nhiều (*the Smiths'*); *'s* đặt cuối cả cụm (*Tom, Dick and Harry's office; the President of France's visit*). | B2 |
| G11.5 | Dùng *'s* với người, nhóm người, động vật và cụm thời gian (*an hour's wait, ten minutes' time*); với đồ vật dùng *of* (*the back of my computer*). | B2 |

**Câu hỏi mẫu:** `Q01` *The company increased **its / it's** profits.* → **its** · `Q11` *This isn't my umbrella; it's her.* → **hers** · `Q04` *The (children) ______ toys were everywhere.* → **children's**.

---

## G12. Mệnh đề quan hệ và phân từ

**Nguồn:** B1-U17 (tr. 69–71); B2-U23 (tr. 142–147).

| KP | Nội dung | Cấp |
|---|---|---|
| G12.1 | Đại từ quan hệ: *who* (người; động vật có "tính cách"), *which* (vật, động vật), *where* (nơi chốn), *whose* (sở hữu), *when* (thời gian), *why* (lý do), *whom* (tân ngữ chỉ người, trang trọng; bắt buộc sau giới từ). Không lặp lại chủ ngữ/tân ngữ (✗ *the man who he created…*). | B1, B2 |
| G12.2 | **Mệnh đề không xác định**: thông tin thêm, có dấu phẩy, không dùng *that*, không lược đại từ; *which* có thể thay cho cả mệnh đề trước (*We got tickets, which was lucky*). | B1, B2 |
| G12.3 | **Mệnh đề xác định**: thông tin cần thiết, không dấu phẩy, dùng được *that*, lược đại từ khi nó làm tân ngữ (*the DVD I told you about*). | B1, B2 |
| G12.4 | Giới từ trong mệnh đề quan hệ: *where = in which*, *when = in which*; trang trọng: giới từ + *whom/which*; thân mật: giới từ cuối mệnh đề. Không thêm giới từ khi đã dùng *where/when*. | B2 |
| G12.5 | **Phân từ**: hiện tại (V-ing), quá khứ (V3), hoàn thành (*having + V3*). Dùng sau giới từ/liên từ (*After having played…*), chỉ lý do (*Having seen the film before, I knew…*), hai hành động đồng thời, rút gọn mệnh đề quan hệ (*the person chosen for the part*), hành động liên tiếp (*Having finished…*), thay bị động (*Made to wait, the actor…*). Chủ ngữ của phân từ phải trùng chủ ngữ câu (✗ *Watching TV, a news report came on*). | B2 |

**Câu hỏi mẫu:** `Q07` *That's the teacher ______ son won the national prize.* → **whose** · `Q08` *I finished my essay. Then I went to bed.* **HAVING** → *______, I went to bed.* → **Having finished my essay** · `Q11` *My sister, that lives in Hanoi, is a doctor.* → **who**.

**Liên hệ IELTS:** câu phức với mệnh đề quan hệ là tiêu chí "range of complex structures" cho band 6+.

---

## G13. Động từ khuyết thiếu 1: khả năng, xin phép, lời khuyên

**Nguồn:** B1-U19 (tr. 78–80); B2-U13 (tr. 78–83, phần 1).

| KP | Nội dung | Cấp |
|---|---|---|
| G13.1 | Đặc điểm modal: một dạng duy nhất, theo sau là động từ nguyên mẫu không *to*, nghi vấn đảo modal lên trước, bị động *modal + be + V3*. Bán khuyết thiếu: *ought to, have to, need to* (*have to, need to* chia theo ngôi và thì). | B1, B2 |
| G13.2 | **Khả năng**: *can* (hiện tại/chung; quyết định về khả năng tương lai), *could* (quá khứ chung; giả định hiện tại *If only I could…*), *could have + V3* (giả định quá khứ); *be able to* cho các thì khác và dạng nguyên mẫu. | B1, B2 |
| G13.3 | **Xin phép / cho phép**: *can, could, may* (mức lịch sự tăng dần *can < could < may*). Quá khứ: dùng *was allowed to*, không dùng modal (trừ *could* trong câu tường thuật). | B1, B2 |
| G13.4 | **Lời khuyên**: *should, ought to*. | B1, B2 |

**Câu hỏi mẫu:** `Q01` *After months of practice, she **could / was able to** pass the driving test last week.* → **was able to** (một lần cụ thể thành công) · `Q02` *______ I use your phone, please?* A May B Must C Should D Need → **A**.

---

## G14. Động từ khuyết thiếu 2: bắt buộc, cần thiết, mức độ chắc chắn

**Nguồn:** B1-U20 (tr. 81–83); B2-U13 (tr. 78–83, phần 2).

| KP | Nội dung | Cấp |
|---|---|---|
| G14.1 | **Bắt buộc**: *must, have to, need to* (hiện tại/tương lai), *had to* (quá khứ), *will have/need to* (tương lai). *must* thiên về nghĩa vụ tự đặt ra, hay gặp trong biển báo; *have to* nghĩa vụ bên ngoài, phổ biến khi nói; *must* không có dạng nguyên mẫu (✗ *to must*), câu hỏi thường dùng *Do I have/need to…?* | B1, B2 |
| G14.2 | **Không bắt buộc**: *don't have to / don't need to / needn't*; quá khứ: *didn't have to / didn't need to* (có thể đã làm hoặc không) vs *needn't have + V3* (đã làm nhưng không cần). **mustn't** (cấm) ≠ **don't have to** (không cần). *need* + V-ing mang nghĩa bị động (*This syringe needs sterilising*). | B1, B2 |
| G14.3 | **Mức độ chắc chắn ở hiện tại/tương lai**: *must* (chắc chắn đúng), *can't/couldn't* (chắc chắn không), *should/ought to* (có khả năng cao), *could/may/might* (có thể). Thường dùng khi có bằng chứng. | B1, B2 |

**Câu hỏi mẫu:** `Q01` *You **mustn't / don't have to** bring food; lunch is provided.* → **don't have to** · `Q02` *The lights are off. They ______ be at home.* A must B can't C should D needn't → **B**.

---

## G15. Động từ khuyết thiếu + hoàn thành (modal perfect)

**Nguồn:** B1-U22 (tr. 94–96); B2-U13 (tr. 78–83, phần criticism và certainty about the past).

| KP | Nội dung | Cấp |
|---|---|---|
| G15.1 | Cấu trúc *modal + have + V3*. *could have + V3*: đã có cơ hội/khả năng nhưng không làm (khác *could + V* = khả năng chung trong quá khứ). | B1, B2 |
| G15.2 | **Phê phán**: *should/ought to have + V3* (lẽ ra nên), *shouldn't have + V3*. | B1, B2 |
| G15.3 | **Suy đoán về quá khứ**: *must have* (chắc chắn đã), *can't/couldn't have* (chắc chắn không), *could/may/might have* (có thể đã); *could/might have* cho quá khứ giả định (*you could have become ill*). | B1, B2 |
| G15.4 | **Kỳ vọng**: *should/ought to have + V3* – điều lẽ ra đã xảy ra nhưng không (*Jim should have arrived half an hour ago*). Liên kết *needn't have + V3* (G14.2). | B1, B2 |

**Câu hỏi mẫu:** `Q08` *I'm sure she didn't see us.* **CAN'T** → *She ______ us.* → **can't have seen** · `Q02` *You ______ told me the meeting was cancelled! I waited for an hour.* A must have B should have C might have D needn't have → **B**.

---

## G16. Câu hỏi, câu hỏi đuôi, câu hỏi gián tiếp

**Nguồn:** B1-U23 (tr. 97–99); B2-U19 (tr. 118–123).

| KP | Nội dung | Cấp |
|---|---|---|
| G16.1 | **Cấu tạo câu hỏi** với: động từ thường ở các thì đơn (*do/does/did*), tiếp diễn, hoàn thành; *be, have* là động từ chính; modal; từ để hỏi (*who, whose, what, which, where, when, why, how, to whom*). Bị động: chỉ trợ động từ đầu tiên đảo lên (*Has he been arrested?*). Động từ *mean* tạo câu hỏi như động từ thường. | B1, B2 |
| G16.2 | **Who/What hỏi chủ ngữ** (không dùng *do*: *Who told you?*) và **hỏi tân ngữ** (dùng *do*: *Who did you tell?*). | B1, B2 |
| G16.3 | **Câu hỏi đuôi**: khẳng định → đuôi phủ định và ngược lại; với mọi thì, *be, have* (*haven't/don't*), modal; *Let's… shall we?*; mệnh lệnh *…, will you?*; *I am… aren't I?*; *I'm not… am I?*; *everyone/no one/someone* → *they*; câu có từ phủ định (*no, never, hardly, little, nobody*) → đuôi khẳng định; chủ ngữ *there* → lặp *there*. Ngữ điệu: xuống (mong đồng ý), lên (kiểm tra thông tin). Mỹ: *They've got…, don't they?* | B1, B2 |
| G16.4 | **Câu hỏi gián tiếp**: cụm mở đầu (*Can/Could you tell me…, Could you let me know…, Do you know…, I wonder if…, I would like to know…*) + mệnh đề **trật tự câu khẳng định**; câu hỏi Yes/No dùng *if/whether*; dấu chấm hỏi tuỳ cụm mở đầu. | B1, B2 |

**Câu hỏi mẫu:** `Q04` Câu hỏi đuôi: *Nobody called while I was out, ______?* → **did they** · `Q11` *Could you tell me where is the station?* → **where the station is** · `Q02` *Let's start the meeting, ______?* A will we B shall we C don't we D won't we → **B**.

**Liên hệ IELTS:** Speaking – đặt câu hỏi lịch sự, câu hỏi đuôi trong giao tiếp tự nhiên.

---

## G17. So/such … that, too/enough

**Nguồn:** B1-U25 (tr. 106–108); B2-U11 (tr. 67, phần 2).

| KP | Nội dung | Cấp |
|---|---|---|
| G17.1 | **so … that**: *so + adj/adv + that*, *so + many/much + N + that*; **such … that**: *such + a/an + adj + N số ít*, *such + adj + N số nhiều/không đếm được*, *such + a lot of + N*. *that* có thể lược. Phân biệt *so* chỉ kết quả với *so* = vì vậy. | B1, B2 |
| G17.2 | **too**: *too + adj/adv (+ for sb) (+ to V)*, *too + many/much + N*; chỉ dùng cho ý tiêu cực (✗ *This job is great because you get paid too much*); nghĩa tích cực dùng *very/really/extremely*. | B1, B2 |
| G17.3 | **enough**: *adj/adv + enough*, *enough + N* (+ *for sb*) (+ *to V*); *enough* luôn đứng sau tính từ (✗ *enough old*). Lỗi: dùng *enough* thay *quite/fairly* (✓ *It's quite dangerous*). | B1, B2 |

**Câu hỏi mẫu:** `Q08` *The exam was very difficult. Many students failed.* **SUCH** → *It was ______ that many students failed.* → **such a difficult exam** · `Q11` *She isn't enough old to vote.* → **old enough**.

---

## G18. So sánh hơn và so sánh nhất

**Nguồn:** B1-U26 (tr. 109–111); B2-U11 (tr. 66, phần 1).

| KP | Nội dung | Cấp |
|---|---|---|
| G18.1 | **Tính từ**: 1 âm tiết +*-er/-est*; tận cùng *-e* +*-r/-st*; nguyên âm + phụ âm → gấp đôi phụ âm (*big–bigger*); 2 âm tiết tận cùng *-y* → *-ier/-iest*; 2+ âm tiết *more/less, most/least*; một số tính từ 2 âm tiết theo cả hai cách (*cleverer*). Bất quy tắc: *good–better–best, bad–worse–worst, far–farther/further, little–less–least, much/many–more–most*. | B1, B2 |
| G18.2 | **Trạng từ**: *more/most + adv* (*more carefully*); bất quy tắc: *well–better–best, badly–worse–worst, fast, hard, early–earlier, late–later, near, soon, far, often (more often)*. | B1, B2 |
| G18.3 | So sánh hơn thường đi với *than*; so sánh nhất thường có *the*; so sánh một thành viên với cả nhóm (*the hardest of all the jobs*). | B1, B2 |

**Câu hỏi mẫu:** `Q04` *This is the (bad) ______ traffic jam I've ever seen.* → **worst** · `Q01` *Could you speak **more slowly / slowlier**?* → **more slowly**.

**Liên hệ IELTS:** Writing Task 1 so sánh số liệu (*significantly higher than, the lowest*).

---

## G19. Câu điều kiện; unless, in case, as/so long as, provided (that)

**Nguồn:** B1-U28 (tr. 118–120), B1-U29 (tr. 121–123), B1-U40 (tr. 166, *unless*); B2-U9 (tr. 54–59).

| KP | Nội dung | Cấp |
|---|---|---|
| G19.1 | Câu điều kiện gồm mệnh đề điều kiện (*if*) và mệnh đề kết quả; *if* đứng đầu thì có dấu phẩy, kết quả đứng đầu thì không. | B1, B2 |
| G19.2 | **Loại 0**: *if + HTĐ, HTĐ* – sự thật, định nghĩa khoa học. | B1, B2 |
| G19.3 | **Loại 1**: *if + thì hiện tại, will + V* – tình huống có thật/có khả năng; thay *will* bằng *may, might, can, could, should…*; dùng mệnh lệnh ở mệnh đề kết quả; *If you should…* (có thể nhưng khó xảy ra). | B1, B2 |
| G19.4 | **Loại 2**: *if + QKĐ/QKTD, would + V* – không có thật/khó xảy ra ở hiện tại/tương lai; lời khuyên *If I were/was you…* (*were* trang trọng hơn); *could/might* thay *would*; *could* trong mệnh đề *if* = *was able to*. | B1, B2 |
| G19.5 | **Loại 3**: *if + QKHT, would have + V3* – giả định trái quá khứ; *could/might/should have*. Phân biệt với loại 2 (QKĐ nhưng không nói về quá khứ). | B1, B2 |
| G19.6 | **Hỗn hợp**: *if + QKHT, would + V* (điều kiện quá khứ → kết quả hiện tại); *if + QKĐ, would have + V3* (điều kiện hiện tại → kết quả quá khứ). **Đảo ngữ** trang trọng: *Should + S + V* (loại 1), *Were + S + to V / Were + S…* (loại 2), *Had + S + V3* (loại 3). Modal có thể đi với dạng tiếp diễn (*We'd still be waiting*). Mỹ đôi khi dùng *would* trong mệnh đề *if*. | B2 |
| G19.7 | **unless** = *if … not / except if*; **in case** = phòng khi; **as/so long as**, **provided (that)** = với điều kiện là. | B1, B2 |

**Câu hỏi mẫu:**

1. `Q04` *If I ______ (know) about the traffic, I would have left earlier.* → **had known**.
2. `Q08` *We'll miss the bus if we don't leave now.* **UNLESS** → *We'll miss the bus ______ now.* → **unless we leave**.
3. `Q08` *If you had told me, I would have helped.* **HAD** → *______, I would have helped.* → **Had you told me**.
4. `Q18` Đúng/Sai: *"If I had studied harder, I would be at university now." – Người nói hiện đang học đại học.* → **Sai**.

**Liên hệ IELTS:** Writing Task 2 (giải pháp, giả định), Speaking Part 3.

---

## G20. Câu tường thuật

**Nguồn:** B1-U31 (tr. 130–132), B1-U32 (tr. 133–135); B2-U21 (tr. 130–135).

| KP | Nội dung | Cấp |
|---|---|---|
| G20.1 | **Lùi thì** khi động từ tường thuật ở quá khứ: HTĐ→QKĐ, HTTD→QKTD, HTHT→QKHT, HTHTTD→QKHTTD, QKĐ→QKHT, QKTD→QKHTTD, *am/is/are going to*→*was/were going to*, *will*→*would*, *can*→*could*, *must/have to*→*had to*, *may*→*might*. Không lùi: QKHT, *would, should, could, might*; sự thật khoa học/điều vẫn đúng; động từ tường thuật ở hiện tại (*Tony says…*). | B1, B2 |
| G20.2 | **Đổi đại từ, từ chỉ định, thời gian, nơi chốn**: *I→he/she, my→his/her, this/that + N→the/that, these/those→the/those/they/them, here→there, now→then/at that moment, today→that day, tomorrow→the next/following day, tonight→that night, yesterday→the day before/previous day, next week→the following week, last week→the week before/previous week, ago→before/previously*. Không đổi khi thông tin vẫn đúng tại lúc tường thuật. | B1, B2 |
| G20.3 | **Câu hỏi tường thuật**: Yes/No → *asked if/whether*; Wh- → giữ từ để hỏi; trật tự câu khẳng định, không dấu hỏi (✗ *asked when would they finish*). *Shall I…?* → *asked if I should*. | B1, B2 |
| G20.4 | **Mệnh lệnh, yêu cầu**: *told sb (not) to V*, *asked sb (not) to V*. | B1 |
| G20.5 | **Động từ tường thuật và mẫu câu**: V + N (*deny the accusation*); V + that (*claim, deny, say, state, suggest*); V + V-ing (*deny, suggest*); V + to V (*agree, claim, refuse, promise*); V + sb + to V (*ask, beg, command, order, tell, advise*); V (+ to sb) + for + V-ing (*apologise*); V + sb + N (*ask sb a question, tell sb the truth*). | B1, B2 |

**Câu hỏi mẫu:** `Q08` *"I'll call you tomorrow," Nam said to me.* **WOULD** → *Nam said ______ day.* → **he would call me the next/following** · `Q11` *She asked me where did I live.* → **where I lived** · `Q02` *He ______ breaking the window.* A refused B denied C promised D agreed → **B**.

---

## G21. Wish, if only, quá khứ giả định

**Nguồn:** B1-U35 (tr. 145–147); B2-U25 (tr. 154, phần 1).

| KP | Nội dung | Cấp |
|---|---|---|
| G21.1 | *wish / if only* + **QKĐ/QKTD**: ước về hiện tại/chung; *I/he/she was/were* (*were* trang trọng hơn). + **QKHT**: ước về quá khứ. + **would + V**: phàn nàn, phê phán người khác/tình huống (không dùng *would* cho chính mình: ✗ *I wish I would…*). + **could + V**: ước về khả năng/sự cho phép. + **to V**: mong muốn trang trọng (*I wish to try on this gown*). | B1, B2 |
| G21.2 | Với điều có thể xảy ra ở tương lai dùng **hope** (*I hope it doesn't snow*; *I hope to have…*), không dùng *wish*. | B1, B2 |
| G21.3 | **Quá khứ giả định** (unreal past): QKĐ dùng cho hiện tại/tương lai sau *suppose, what if, imagine* (hiện tại = khả năng cao hơn), *would rather + sb + QKĐ*, *it's (high/about) time (that) + QKĐ*, câu hỏi lịch sự (*Did you want…?*), câu điều kiện loại 2. | B2 |

**Câu hỏi mẫu:** `Q04` *I wish I ______ (not/spend) so much money last weekend.* → **hadn't spent** · `Q01` *It's high time you **start / started** revising.* → **started**.

---

## G22. V-ing hay to V; prefer, would rather, had better; chỉ mục đích

**Nguồn:** B1-U37 (tr. 154–156); B2-U17 (tr. 106–111); Phụ lục B2 tr. 184.

| KP | Nội dung | Cấp |
|---|---|---|
| G22.1 | **+ V-ing**: *admit, appreciate, avoid, can't help, delay, deny, detest, discuss, dislike, enjoy, escape, face, fancy, feel like, finish, give up, involve, keep (on), mention, mind, miss, postpone, practise, put off, resist, risk, suggest, take up, understand*; sau giới từ; sau cụm kết thúc bằng *to* (*look forward to hearing*); V-ing làm chủ ngữ. | B1, B2 |
| G22.2 | **+ to V**: *advise, afford, agree, appear, arrange, ask, attempt, beg, choose, decide, encourage, expect, fail, help, hope, invite, learn, manage, offer, plan, pleased, prepare, pretend, promise, refuse, seem, teach, tell, tend, want, wish, would like*; một số có tân ngữ trước to V (*want sb to do*). | B1, B2 |
| G22.3 | **+ tân ngữ + V nguyên mẫu**: *let, make* (+ *feel, hear, notice, see, watch*). Bị động: *be made/heard/seen to do*. *see/hear sb do* (trọn vẹn) vs *see/hear sb doing* (một phần). | B1, B2 |
| G22.4 | **Cả hai, nghĩa không đổi**: *begin, can't bear/stand, continue, hate, intend, like, love, prefer, start*. **Cả hai, nghĩa thay đổi**: *remember, forget, stop, try* (B1) và thêm *go on, learn/teach, like, mean, regret, consider/imagine* (B2). | B1, B2 |
| G22.5 | **prefer** *N/V-ing to N/V-ing* (sở thích chung); **would prefer** *to V (rather than V)*; **would rather** *V (than V)*; **would rather + sb + QKĐ**; **had better + V** (lời khuyên); *I prefer not to…* (không nói *I don't prefer*). | B2 |
| G22.6 | **Chỉ mục đích**: *to V, in order to V, so as to V, so (that) + mệnh đề*; phủ định: *in order not to / so as not to* (✗ *not to* đứng một mình). | B2 |

**Câu hỏi mẫu:** `Q01` *I'll never forget **meeting / to meet** my idol for the first time.* → **meeting** · `Q04` *We stopped ______ (buy) some water on the way.* → **to buy** · `Q08` *I think you should see a doctor.* **BETTER** → *You ______ a doctor.* → **had better see**.

---

## G23. Both/either/neither; so/neither/nor + trợ động từ

**Nguồn:** B1-U38 (tr. 157–159); B2-U27 (tr. 166, "Other inversions").

| KP | Nội dung | Cấp |
|---|---|---|
| G23.1 | **both … and** (nhấn cả hai đều đúng); **either … or** (lựa chọn giữa hai); **neither … nor** (cả hai đều không) với danh từ, tính từ, động từ; *both/either/neither of + đại từ/the N* (bắt buộc *of* trước đại từ: *neither of us*). | B1 |
| G23.2 | **so + trợ động từ/modal + S** (bổ sung ý khẳng định), **neither/nor + trợ động từ + S** (bổ sung ý phủ định); trả lời ngắn *So do I / Nor do I / Neither do I*. | B1, B2 |
| G23.3 | Đảo ngữ sau *as*: *The manager was nervous, as were the rest of the staff*. | B2 |

**Câu hỏi mẫu:** `Q07` *"I don't like horror films." "______ do I."* → **Neither/Nor** · `Q08` *Tom can't swim and his sister can't swim either.* **NEITHER** → *______ his sister can swim.* → **Neither Tom nor**.

---

## G24. Liên từ: tương phản và thời gian

**Nguồn:** B1-U40 (tr. 166–168); B2-U25 (tr. 155, phần contrast).

| KP | Nội dung | Cấp |
|---|---|---|
| G24.1 | Mệnh đề thời gian với *after, as soon as, before, until/till, when, while* + thì hiện tại cho tương lai (dùng chung với G04.6). | B1 |
| G24.2 | **although / though / even though** + mệnh đề (đầu hoặc giữa câu); *even though* nhấn mạnh hơn, *though* thân mật hơn và có thể đứng cuối câu. | B1, B2 |
| G24.3 | **in spite of / despite** + V-ing / N / *the fact (that)* + mệnh đề; dạng hoàn thành *despite having worn*; chủ ngữ của V-ing phải trùng chủ ngữ câu. | B1, B2 |
| G24.4 | **however / nevertheless** (nối hai câu; đứng đầu, giữa hoặc cuối câu thứ hai; *nevertheless* trang trọng hơn); **while / whereas** đối lập hai sự thật. | B1, B2 |

**Câu hỏi mẫu:** `Q01` ***Despite / Although** the heavy rain, the match continued.* → **Despite** · `Q08` *Although she was tired, she kept working.* **SPITE** → *______ tired, she kept working.* → **In spite of being**.

**Liên hệ IELTS:** từ nối tương phản là tiêu chí *Coherence & Cohesion* trong Writing Task 2.

---

## G25. Đảo ngữ

**Nguồn:** B2-U27 (tr. 166, phần inversion).

| KP | Nội dung | Cấp |
|---|---|---|
| G25.1 | **Đảo ngữ với trạng từ phủ định đứng đầu câu** (trang trọng): *Never, Rarely, Seldom, No sooner … than, Hardly … when, Not only … but also, Under no circumstances, At no time/point, Little (+ động từ suy nghĩ), Not until, Only (when/after/at…)* + trợ động từ + S + V. Với *Not until/Only* đảo ở mệnh đề chính (✓ *Only when I had finished… was I allowed…*). | B2 |
| G25.2 | **Đảo ngữ khác**: sau *so/such* đầu câu (*So late was it that…; Such a hot day was it that…*), trong câu trả lời ngắn (*So am I*), trong điều kiện (*Were our staff better trained…; Had I known…*). | B2 |

**Câu hỏi mẫu:** `Q08` *I had never seen such a beautiful beach.* **NEVER** → *______ such a beautiful beach.* → **Never had I seen** · `Q02` *No sooner ______ home than it started to pour.* A I had got B had I got C did I get D I got → **B**.

**Liên hệ IELTS:** dùng có kiểm soát trong Writing Task 2 để tăng điểm *range*; không lạm dụng trong Speaking.


# 6. Danh mục chủ đề từ vựng

## 6.1 Bảng tổng hợp 28 chủ đề

| Mã | Chủ đề (sách) | Tên hiển thị | Nguồn | Glossary trong sách |
|---|---|---|---|---|
| V1-01 | Fun and games | Giải trí và trò chơi | B1-U3 (tr. 12–15) | tr. 184 |
| V1-02 | Learning and doing | Học tập và hành động | B1-U6 (tr. 24–27) | tr. 185 |
| V1-03 | Coming and going | Đi lại và du lịch | B1-U9 (tr. 36–39) | tr. 186 |
| V1-04 | Friends and relations | Bạn bè và gia đình | B1-U12 (tr. 48–51) | tr. 187 |
| V1-05 | Buying and selling | Mua và bán | B1-U15 (tr. 60–63) | tr. 189 |
| V1-06 | Inventions and discoveries | Phát minh và khám phá | B1-U18 (tr. 72–75) | tr. 190 |
| V1-07 | Sending and receiving | Gửi và nhận, truyền thông | B1-U21 (tr. 84–87) | tr. 191 |
| V1-08 | People and daily life | Con người và đời sống | B1-U24 (tr. 100–103) | tr. 192 |
| V1-09 | Working and earning | Công việc và thu nhập | B1-U27 (tr. 112–115) | tr. 194 |
| V1-10 | Body and lifestyle | Cơ thể và lối sống | B1-U30 (tr. 124–127) | tr. 195 |
| V1-11 | Creating and building | Sáng tạo, thời trang, xây dựng | B1-U33 (tr. 136–139) | tr. 196 |
| V1-12 | Nature and the universe | Thiên nhiên và vũ trụ | B1-U36 (tr. 148–151) | tr. 197 |
| V1-13 | Laughing and crying | Cảm xúc | B1-U39 (tr. 160–163) | tr. 199 |
| V1-14 | Problems and solutions | Vấn đề và giải pháp | B1-U42 (tr. 172–175) | tr. 200 |
| V2-01 | Travel and transport | Du lịch và giao thông | B2-U2 (tr. 12–15) | tr. 186 |
| V2-02 | Hobbies, sport and games | Sở thích, thể thao, trò chơi | B2-U4 (tr. 24–27) | tr. 186 |
| V2-03 | Science and technology | Khoa học và công nghệ | B2-U6 (tr. 36–39) | tr. 187 |
| V2-04 | The media | Truyền thông | B2-U8 (tr. 48–51) | tr. 188 |
| V2-05 | People and society | Con người và xã hội | B2-U10 (tr. 60–63) | tr. 189 |
| V2-06 | The law and crime | Pháp luật và tội phạm | B2-U12 (tr. 72–75) | tr. 190 |
| V2-07 | Health and fitness | Sức khoẻ và thể chất | B2-U14 (tr. 84–87) | tr. 191 |
| V2-08 | Food and drink | Ăn uống | B2-U16 (tr. 100–103) | tr. 192 |
| V2-09 | Education and learning | Giáo dục | B2-U18 (tr. 112–115) | tr. 193 |
| V2-10 | Weather and the environment | Thời tiết và môi trường | B2-U20 (tr. 124–127) | tr. 193–194 |
| V2-11 | Money and shopping | Tiền bạc và mua sắm | B2-U22 (tr. 136–139) | tr. 195 |
| V2-12 | Entertainment | Giải trí | B2-U24 (tr. 148–151) | tr. 195 |
| V2-13 | Fashion and design | Thời trang và thiết kế | B2-U26 (tr. 160–163) | tr. 196 |
| V2-14 | Work and business | Công việc và kinh doanh | B2-U28 (tr. 172–175) | tr. 197 |

Gần như mọi chủ đề trùng với chủ đề IELTS Speaking/Writing thường gặp (Travel, Education, Technology, Media, Crime, Health, Environment, Work…). Mỗi chủ đề trên web hiển thị thêm nhãn "Chủ đề IELTS liên quan" [ĐX].

## 6.2 Nội dung chi tiết từng chủ đề [SÁCH]

Danh sách dưới đây là toàn bộ mục từ trong bảng trình bày của từng unit, dùng làm checklist nhập liệu flashcard. Nghĩa tiếng Việt của phrasal verb được dịch từ định nghĩa tiếng Anh trong sách; biên tập viên bổ sung nghĩa tiếng Việt, phiên âm và ví dụ cho từ vựng chủ đề khi nhập (glossary ở cuối sách có định nghĩa và câu ví dụ tiếng Anh cho từng từ).

### V1-01 Fun and games (B1-U3)

- **Từ vựng chủ đề (30):** beat, board game, captain, challenge, champion, cheat, classical music, club, coach, competition, concert, defeat, entertaining, folk music, group, gym, have fun, interest, member, opponent, organise, pleasure, referee, rhythm, risk, score, support, team, train, video game.
- **Phrasal verbs (8):** carry on (tiếp tục lâu), eat out (ăn ở nhà hàng), give up (bỏ thói quen), join in (tham gia), send off (đuổi khỏi sân), take up (bắt đầu sở thích), turn down (vặn nhỏ), turn up (vặn to).
- **Cụm giới từ:** for fun, in the middle (of), in time (for), on CD/DVD/video, on stage.
- **Word patterns:** bored with, crazy about, good at, interested in, keen on, popular with; feel like, listen to, take part in; a book (by sb) about, a fan of, a game against.
- **Word formation:** act → action, (in)active, actor; athlete → athletic, athletics; child → children, childhood; collect → collection, collector; entertain → entertainment; hero → heroic, heroine; music → musical, musician; play → player, playful; sail → sailing, sailor; sing → sang, sung, song, singer, singing.

### V1-02 Learning and doing (B1-U6)

- **Từ vựng chủ đề (30):** achieve, brain, clever, concentrate, consider, course, degree, experience, expert, fail, guess, hesitate, instruction, make progress, make sure, mark, mental, pass, qualification, remind, report, revise, search, skill, smart, subject, take an exam, talented, term, wonder.
- **Phrasal verbs (8):** cross out (gạch bỏ), look up (tra cứu), point out (chỉ ra), read out (đọc to), rip up (xé vụn), rub out (tẩy), turn over (lật mặt), write down (ghi lại).
- **Cụm giới từ:** by heart, for instance, in conclusion, in fact, in favour (of), in general.
- **Word patterns:** capable of, talented at; cheat at/in, confuse sth with, continue with, cope with, help (sb) with, know about, learn about, succeed in; an opinion about/of, a question about.
- **Word formation:** begin → began, begun, beginner, beginning; brave → bravery; correct → correction, incorrect; divide → division; educate → education; instruct → instruction, instructor; memory → memorise, memorial; refer → reference; silent → silence, silently; simple → simplify, simplicity.

### V1-03 Coming and going (B1-U9)

- **Từ vựng chủ đề (30):** abroad, accommodation, book, break, cancel, catch, coach, convenient, crash, crowded, cruise, delay, destination, ferry, flight, foreign, harbour, journey, luggage, nearby, pack, passport, platform, public transport, reach, resort, souvenir, traffic, trip, vehicle.
- **Phrasal verbs (8):** get in(to) (lên xe hơi), get off (xuống xe buýt/tàu), get on(to) (lên xe buýt/tàu), get out (of) (ra khỏi xe/toà nhà), go away (rời đi), go back (to) (quay lại), set off (khởi hành), take off (cất cánh).
- **Cụm giới từ:** by air/sea/bus/car, on board, on foot, on holiday, on schedule, on the coast.
- **Word patterns:** close to, famous for, far from, late for, suitable for; arrive at/in, ask (sb) about, ask for, look at, prepare for, provide sb with, wait for.
- **Word formation:** attract → attractive, attraction; back → backwards; choose → chose, chosen, choice; comfort → (un)comfortable; depart → departure; direct → direction; drive → drove, driven, driver; fly → flew, flown, flight; travel → traveller; visit → visitor.

### V1-04 Friends and relations (B1-U12)

- **Từ vựng chủ đề (30):** apologise, boyfriend, close, confident, cool, couple, decorate, defend, divorced, flat, generous, girlfriend, grateful, guest, independent, introduce, loving, loyal, mood, neighbourhood, ordinary, patient, private, recognise, relation, rent, respect, single, stranger, trust.
- **Phrasal verbs (8):** bring up (nuôi dạy), fall out (with) (cãi nhau, cạch mặt), get on (with) (hoà hợp), go out with (hẹn hò), grow up (lớn lên), let down (làm thất vọng), look after (chăm sóc), split up (chia tay).
- **Cụm giới từ:** by yourself, in common (with), in contact (with), in love (with), on purpose, on your own.
- **Word patterns:** fond of, jealous of, kind to, married to, proud of; admire sb for, apologise (to sb) for, argue (with sb) about, care about, chat (to sb) about; an argument (with sb) about, a relationship with.
- **Word formation:** able → ability, disabled, unable; admire → admiration; care → careful, careless; confident → confidence; forgive → forgave, forgiven, forgiveness; honest → dishonest, honesty; introduce → introduction; lie → liar, lying; person → personality, personal; relate → relative, relation, relationship.

### V1-05 Buying and selling (B1-U15)

- **Từ vựng chủ đề (30):** advertisement, afford, bargain, brand, catalogue, change, coin, cost, customer, debt, demand, export, fee, fortune, import, invest, obtain, owe, own, profit, property, purchase, receipt, require, sale, save, select, supply, variety, waste.
- **Phrasal verbs (8):** add up (cộng tổng), come back (from) (trở về), give away (cho không), hurry up (nhanh lên), pay back (trả nợ), save up (for) (để dành), take back (trả lại hàng), take down (lấy xuống).
- **Cụm giới từ:** by credit card/cheque, for rent, for sale, in cash, in debt, in good/bad condition.
- **Word patterns:** wrong about/with; belong to, borrow sth from, buy sth from, choose between, compare sth to/with, decide on, lend sth to, pay for, spend sth on; an advert(isement) for.
- **Word formation:** add → addition; afford → affordable; compare → comparison; decide → decision; expense → (in)expensive; judge → judgement; serve → service, servant; true → truth, untrue, truthful; use → useful, useless; value → valuable.

### V1-06 Inventions and discoveries (B1-U18)

- **Từ vựng chủ đề (30):** artificial, automatic, complicated, decrease, digital, discover, effect, equipment, estimate, exact, experiment, gadget, hardware, invent, involve, laboratory, lack, laptop, maximum, minimum, operate, plastic, program, research, run, screen, software, sudden, technology, unique.
- **Phrasal verbs (8):** break down (hỏng máy), come across (tình cờ thấy), find out (tìm ra), make up (bịa ra), pull off (giật đứt), throw away (vứt đi), turn off (tắt), turn on (bật).
- **Cụm giới từ:** at last, by chance, in my opinion, in the end, in the future, out of order.
- **Word patterns:** different from/to, full of; begin sth with, connect sth to/with, disconnect sth from, fill sth with, result in; a difference between, an idea about, a number of, a reason for, a type of.
- **Word formation:** boil → boiler, boiling; chemist → chemical, chemistry; conclude → conclusion; examine → exam(ination), examiner; fascinate → fascination, fascinating; history → historic, historian; identical → identically; long → length; measure → measurement; science → scientist.

### V1-07 Sending and receiving (B1-U21)

- **Từ vựng chủ đề (30):** accent, announcement, broadcast, channel, clear, click, contact, file, formal, image, informal, Internet, interrupt, link, media, mobile phone, online, pause, persuade, pronounce, publish, report, request, ring, signal, swear, type, viewer, website, whisper.
- **Phrasal verbs (8):** call back (gọi lại), come out (được xuất bản), cut off (cắt kết nối), fill in (điền vào), hang up (gác máy), log off (đăng xuất), log on(to) (đăng nhập), print out (in ra).
- **Cụm giới từ:** by e-mail/phone/letter, on the Internet, on the news, on the phone, on the radio, on TV.
- **Word patterns:** comment on, communicate with, glance at, receive sth from, reply to, send sth to sb, talk (to sb) about, tell sb about, translate (from sth) into, write (to sb) about; information about, a letter (from sb) about.
- **Word formation:** certain → certainly, certainty; communicate → communication; connect → connection, disconnect; deliver → delivery; express → expression, expressive; inform → informative, information; predict → prediction, (un)predictable; secret → secretly, secrecy; speak → spoke, spoken, speaker, speech; translate → translation, translator.

### V1-08 People and daily life (B1-U24)

- **Từ vựng chủ đề (30):** admit, arrest, charity, commit, community, court, criminal, culture, familiar, government, habit, identity card, illegal, politics, population, prison, protest, resident, responsible, rob, routine, schedule, situation, social, society, steal, tradition, typical, vote, youth club.
- **Phrasal verbs (8):** break in(to) (đột nhập), catch up (with) (đuổi kịp), get away with (thoát tội), get up (thức dậy), move in (dọn đến), put away (cất đi), wake up (tỉnh giấc), wash up (rửa bát).
- **Cụm giới từ:** against the law, at the age of, in public, in response to, in touch (with), in your teens/twenties.
- **Word patterns:** angry (with sb) about, guilty of; accuse sb of, blame sb for, blame sth on, criticise sb for, forget about, forgive sb for, invite sb to, punish sb for, share sth with, smile at.
- **Word formation:** agree → agreement, disagree; belief → believe, (un)believable; courage → courageous; elect → election; equal → equality, unequal; life → live, alive; nation → nationality, (inter)national; peace → peaceful(ly); prison → prisoner; shoot → shot, shooting.

### V1-09 Working and earning (B1-U27)

- **Từ vựng chủ đề (30):** ambition, application, bank account, boss, career, colleague, company, contract, department, deserve, earn, fame, goal, impress, income, industry, interview, leader, manager, pension, poverty, pressure, previous, profession, retire, salary, staff, strike, tax, wealthy.
- **Phrasal verbs (8):** call off (huỷ), give back (trả lại), go on (diễn ra), put off (hoãn), set up (thành lập), stay up (thức khuya), take away (mang đi), take over (tiếp quản).
- **Cụm giới từ:** at the moment, in charge (of), on business, on strike, on time, on/off duty.
- **Word patterns:** careful with, difficult for, fed up with, ready for, responsible for; apply for, depend on, inform sb about, refer to, work as, work for; a kind of.
- **Word formation:** assist → assistant, assistance; beg → beggar; boss → bossy; employ → (un)employment, employer, employee, unemployed; fame → famous; occupy → occupation; office → officer, (un)official; retire → retired, retirement; safe → save, unsafe, safety; succeed → success, (un)successful.

### V1-10 Body and lifestyle (B1-U30)

- **Từ vựng chủ đề (30):** affect, balance, benefit, breathe, chew, chop, contain, cough, cure, exercise, flu, have an operation, healthy, ignore, infection, ingredient, injury, limit, meal, pill, recover, salty, slice, sour, spicy, stir, suffer, taste, treatment, vitamin.
- **Phrasal verbs (8):** cut down (on) (cắt giảm), fall down (vấp ngã), get over (hồi phục), go off (ôi thiu), lie down (nằm xuống), put on (tăng cân), sit down (ngồi xuống), stand up (đứng lên).
- **Cụm giới từ:** in addition (to), in comparison to/with, in shape, on a diet (và các cụm khác trong bảng sách, đối soát khi nhập).
- **Word patterns:** addicted to, allergic to, covered in/with, pleased with; combine sth with, complain (to sb) about, die from/of, fight against, recover from, smell of; a cure for, a recipe for.
- **Word formation:** bake → baker, bakery; bend → bent; cook → cooker, cookery; intend → intention, intentional; jog → jogging, jogger; medicine → medical; pain → painful, painless; reduce → reduction; sense → sensible, sensitive; weigh → weight.

### V1-11 Creating and building (B1-U33)

- **Từ vựng chủ đề (30):** ancient, checked, cotton, create, design, fix, fold, gallery, improvement, loose, maintain, match, material, notice, pattern, pile, practical, rough, shape, silk, sleeve, smooth, stretch, striped, style, suit, suitable, tear, tight, tool.
- **Phrasal verbs (8):** cut off (cắt bỏ), do up (cài, kéo khoá), fill up (đổ đầy), have on (đang mặc), leave out (bỏ sót), put on (mặc vào), take off (cởi ra), try on (mặc thử).
- **Cụm giới từ:** at the back (of), at the end (of), in fashion/style, in front (of), in the corner (of), out of fashion/style.
- **Word patterns:** amazed at/by, disappointed with, familiar with, involved in, similar to; change sth (from sth) into, describe sth as, explain sth to, remind sb of, remove sth from; an influence on, a picture of.
- **Word formation:** art → artist, artistic; break → broke, broken, (un)breakable; compose → composition, composer; exhibit → exhibition; free → freedom; hand → handful, handle; imagine → imagination, imaginative; intelligent → intelligence; perfect → perfection, imperfect; prepare → preparation.

### V1-12 Nature and the universe (B1-U36)

- **Từ vựng chủ đề (30):** amazing, climate, countryside, environment, extinct, forecast, freezing, global, heatwave, insect, lightning, litter, local, locate, mammal, mild, name, origin, planet, preserve, recycle, reptile, rescue, satellite, shower, solar system, species, thunder, wild, wildlife.
- **Phrasal verbs (8):** blow up (nổ tung), build up (tăng dần), clear up (dọn dẹp), go out (tắt lửa), keep out (ngăn vào), put down (đặt xuống), put out (dập lửa), put up (treo lên).
- **Cụm giới từ:** at most, at the top/bottom (of), in the beginning, in the distance, in total, on top (of).
- **Word patterns:** afraid of, aware of, enthusiastic about, serious about, short of; escape from, prevent sb from, save sth from, think about, worry about; damage to, an increase in.
- **Word formation:** centre → central; circle → circular; danger → dangerous; deep → deeply, depth; destroy → destruction, destructive; fog → foggy; garden → gardener, gardening; invade → invasion, invader; nature → natural, naturally; pollute → pollution, polluted.

### V1-13 Laughing and crying (B1-U39)

- **Từ vựng chủ đề (30):** amusing, annoy, attitude, bad-tempered, behave, bully, calm, celebrate, character, depressed, embarrassing, emotion, enthusiastic, feeling, glad, hurt, miserable, naughty, noisy, polite, react, regret, ridiculous, romantic, rude, sense of humour, shy, stress, tell a joke, upset.
- **Phrasal verbs (8):** calm down (bình tĩnh lại), cheer up (vui lên), come on (nhanh lên), go on (tiếp tục), hang on (chờ chút), run away (from) (bỏ chạy), shut up (im lặng), speak up (nói to lên).
- **Cụm giới từ:** at first, at least, at times, in secret, in spite of, in tears.
- **Word patterns:** ashamed of, embarrassed about, frightened of, happy about/with, nervous about, scared of, sorry about/for, surprised at/by, tired of; congratulate sb on, laugh at; a joke about.
- **Word formation:** bore → boring, bored; comedy → comedian; emotion → emotional; energy → energetic; excite → excitement, exciting, excited; feel → felt, feeling(s); happy → unhappy, (un)happiness; hate → hatred; noise → noisy, noisily; sympathy → sympathise, sympathetic.

### V1-14 Problems and solutions (B1-U42)

- **Từ vựng chủ đề (30):** accident, assume, cause, claim, complain, convince, criticise, deny, discussion, doubt, encourage, get rid of, gossip, ideal, insult, investigate, negative, positive, praise, pretend, purpose, refuse, result, rumour, sensible, serious, spare, theory, thought, warn.
- **Phrasal verbs (8):** hang up (treo quần áo), pick up (nhặt lên), put back (để lại chỗ cũ), run out (of) (hết), share out (chia phần), sort out (giải quyết), watch out (cẩn thận), work out (tìm ra lời giải).
- **Cụm giới từ:** by accident/mistake, in a mess, in danger (of), in my view, in trouble, under pressure.
- **Word patterns:** sure about/of; advise against, agree (with sb) about, approve of, believe in, deal with, happen to, hide sth from sb, insist on, rely on; an advantage of, a solution to.
- **Word formation:** advice → advise, adviser; confuse → confused, confusion; except → exception; help → (un)helpful, helpless; luck → (un)lucky, (un)luckily; prefer → preference, preferable; recommend → recommendation; refuse → refusal; solve → solution; suggest → suggestion.

### V2-01 Travel and transport (B2-U2)

- **Cặp/nhóm từ dễ nhầm (topic vocabulary in contrast):** voyage / journey / trip / travel / excursion; view / sight; world / earth; area / territory; season / period; fare / ticket / fee; miss / lose; take / bring / go; book / keep; arrive / reach; live / stay; border / edge / line; length / distance; guide / lead; native / home.
- **Phrasal verbs (15):** catch up with (đuổi kịp), check in (làm thủ tục nhận phòng/lên máy bay), check out (trả phòng; điều tra), drop off (cho xuống xe; ngủ gật), get back (trở về), go away (đi nghỉ), keep up with (theo kịp), make for (đi về hướng), pick up (đón ai), pull in (tấp xe vào lề), run over (cán phải), see off (tiễn), set out/off (khởi hành), take off (cất cánh), turn round (quay lại).
- **Phrases & collocations:** accident (have an accident, by accident), advance (in advance), ahead (go straight ahead, go ahead, be ahead of), direction (a change of direction, in the direction of), head (off the top of your head, head for, head over heels), holiday (go/be on holiday, take a holiday, bank holiday), left (on the left, left-hand side, left-handed), route (plan/take a route), sights (see the sights), sightseeing (go sightseeing), speed (at full speed, speed limit), tour (go on a tour of, tour guide), trip (business/school trip, go on a trip), way (lose/find your way, in a way, on the way, all the way).
- **Word patterns:** afraid of sth/doing, afraid to do; appear to be; arrange sth (with sb), arrange for sb to do; arrive in/at; continue sth/doing/to do/with; differ from; dream about/of; invite sb to do; keen to do, keen on; live in/at/on/for; regret (not) doing, regret to tell; think of/about; write sth (to sb), write sb sth.
- **Word formation:** arrange → rearrange, arrangement; arrive → arrival; broad → breadth, broaden; culture → cultural(ly), (un)cultured; differ → different(ly), difference; direct → indirect, direction, director, (in)directly; distant → distantly, distance; enter → entrance; inhabit → inhabitant; photograph → photography, photographer, photographic; recognise → (un)recognisable, recognition; time → timetable; tour → tourism, tourist; world → worldwide.

### V2-02 Hobbies, sport and games (B2-U4)

- **Nhóm từ dễ nhầm:** pitch / track / court / course / ring / rink; win / beat / score; play / game; spectator / viewer; umpire / referee; final / finale / end / ending; bat / stick / rod / racket; amateur / professional; sport / athletics; interval / half time; draw / equal; competitor / opponent.
- **Phrasal verbs (14):** bring forward (dời sớm hơn), carry on (tiếp tục), get round to (cuối cùng cũng làm), get up to (làm trò, làm điều không nên), go in for (tham gia thi; thích), go off (hết thích), join in (tham gia), knock out (loại khỏi giải; đánh bất tỉnh), look out (coi chừng), pull out (rút lui), put off (hoãn), put up with (chịu đựng), take to (bắt đầu thành thói quen), take up (bắt đầu môn mới; chiếm thời gian/chỗ).
- **Phrases & collocations:** best (make the best of, do your best), chance (have a chance to do/of doing, take a chance, chance of a lifetime), go (your go, have a go), height (in height, afraid of heights), mad (mad about), pleasure (take pleasure in, get pleasure from), popular (popular with/among), side (the opposite side, side with sb, on the winning side), talent (have a talent for, talent contest), time (on time, in time, take your time, spend time doing, for the time being, spare/free time…), turn (in turn, take turns, your turn to do).
- **Word patterns:** compete against/with/for/in; concentrate on; difficult to do, find sth/it difficult; free to do, free from/of/for; interested in; involve sth/doing, involved in; listen to; love sth/doing/to do; mean to do, it means that/doing; prefer to do (rather than), prefer sth/doing (to); stop sth/doing/to do, stop sb from doing; sure/certain that/to do/of.
- **Word formation:** allow → disallow, allowance, allowable; associate → disassociate, association, (un)associated; compete → competition, competitor, competitive(ly); enjoy → enjoyment, enjoyable; equip → equipment, equipped; fortune → misfortune, (un)fortunate(ly); interest → (un)interesting(ly); know → knowledge, (un)knowledgeable; lose → lost, loss; maintain → maintenance; medal → medallist, medallion; oppose → opposition, opponent, opposite, opposing; practice → practise, (im)practical(ly); train → retrain, trainer.

### V2-03 Science and technology (B2-U6)

- **Nhóm từ dễ nhầm:** artificial / false; natural / physical; true / accurate; method / way; engine / machine / motor; aim / cause / reason; estimate / calculate; electric / electronic; invent / discover; research / experiment; progress / development; modern / new; industry / factory; award / reward; take place / occur.
- **Phrasal verbs (14):** break down (hỏng), carry out (tiến hành), come off (thành công), come on (tiến triển), come up with (nghĩ ra), cut off (cắt nguồn cung), find out (tìm ra), give off (toả ra nhiệt/mùi), narrow down (thu hẹp), plug in (cắm điện), put through (nối máy), turn into (biến thành), turn off (tắt), work out (giải ra).
- **Phrases & collocations:** attempt (make an attempt at/to do, in an attempt to do), average (on average), beginning (in the beginning, at the beginning of), bottom (at/on the bottom of), cause (the cause of), conclusion (come to/reach the conclusion, in conclusion), experiment (carry out an experiment on, experiment with), fact (in fact, as a matter of fact, face the facts), introduction (with the introduction of, an introduction to), phone call (make/receive a phone call), photo (take a photo of), research (carry out/do research on/into).
- **Word patterns:** cause sth (to do); consider sth/doing/if/whether, consider sb for, consider it strange (for sb to do); discuss sth/doing (with sb); explain that, explain sth (to sb); intend to do/doing; know (about), know of, be known as; look at/for, look forward to; manage to do; plan sth/to do; possible (for sb) to do, find it impossible to do; result of, result in, result from, as a result of; wonder about/if/whether/why.
- **Word formation:** appear → appearance, apparently; build → builder, building; discover → discovery; explain → explanation; important → unimportant, importance, importantly; introduce → introduction, introductory; invent → inventor, invention; observe → observer, observation; possible → impossible, (im)possibility, (im)possibly; psychology → psychologist, psychological(ly); research → researcher; revolution → revolutionary; science → scientist, (un)scientific(ally); technology → technological(ly), technical(ly), technician, technique; wood → wooden.

### V2-04 The media (B2-U8)

- **Nhóm từ dễ nhầm:** deny / refuse; agree / accept; headline / heading; feature / article; talk show / quiz show / game show; announcer / commentator; tabloid / broadsheet; journalist / columnist; press / media; programme / program; channel / broadcast; bulletin / newsflash.
- **Phrasal verbs (14):** bring up (nêu ra), come on (bắt đầu phát sóng), come out (được xuất bản), fill in (điền), flick through (lật nhanh), go into (đi sâu chi tiết), hand out (phát), look up (tra), make out (giả vờ; nhận ra khó khăn), make up (bịa ra), put forward (đề xuất), see through (nhìn thấu), stand out (nổi bật), turn over (lật trang).
- **Phrases & collocations:** control (in/under/out of control, take control), description (give a description of), difference (make a difference, tell the difference between), granted (take sth for granted), influence (have an influence on), Internet (on/over the Internet, surf the Internet), news (in/on the news, newsflash), place (take place, in place of), question (ask/answer a question, in question), view (in my view, in view of, view of/from), watch (watch out for, keep watch).
- **Word patterns:** according to; announce sth (to sb), announce that; believe sth/in/that/to be; comment on, make a comment about; confuse sth with, confused about/by; correspond with; describe sth/sb as/to; hear sth/about/from; inform sb that/about/of; likely to do/that; persuade sb to do/that/of; point (in) doing; send sb sth; surprise (by surprise, surprised at/by); tell sb sth/that/about/(not) to do.
- **Word formation:** announce → announcement, (un)announced; communicate → communication, (un)communicative, communicator; discuss → discussion; edit → editor, editorial, edited; humour → humorous, humourless; inform → information, (un)informed, (un)informative; journal → journalist, journalism, journalistic; politics → political(ly), politician; power → powerful(ly), powerless(ly), empower; ridicule → ridiculous(ly), ridiculousness; second → secondly, secondary; write → writer, writing, wrote, (un)written.

### V2-05 People and society (B2-U10)

- **Nhóm từ dễ nhầm:** relationship / connection; blame / fault; old / ancient; crowd / audience; enjoy / please; support / assist; kind / polite; sympathetic / likeable; nervous / bad-tempered; sensitive / sensible; company / group; popular / famous; typical / usual / ordinary; close / near; unknown / infamous.
- **Phrasal verbs (15):** ask after (hỏi thăm), bring up (nuôi dạy), fall for (phải lòng; mắc lừa), fall out (with) (cãi nhau), get on (with) (hoà hợp), grow up (lớn lên), look down on (coi thường), look up to (ngưỡng mộ), make up (làm lành), pass away (qua đời), pick on (bắt nạt), put down (hạ thấp), settle down (ổn định, bình tâm lại), stand up for (bênh vực), take aback (làm sửng sốt).
- **Phrases & collocations:** approval (show approval of, meet with sb's approval), argument (have/win/lose an argument), care (take care of, care for/about), courage (have the courage to do), disguise (in disguise), dream (have a dream about, daydream), family (start a family, nuclear/extended family), favour (do sb a favour, in favour of), friend (make friends with, best friend), love (fall in love with), mood (in a good mood, in the mood for), pity (take pity on, it's a pity that), promise (make/break a promise).
- **Word patterns:** agree with/on/to, agree to do/that; allow sb to do; approve of; ask sb sth/to do/about/for/if; attack sb for, an attack on; ban sb from; convince sb of/to do/that; force sb to do/into; independent of/from; let sb do; object to; pretend to be/to do/that; rely on.
- **Word formation:** able → unable, (in)ability, disabled, disability; achieve → achievement; argue → argument, argumentative; care → careful(ly), careless(ly), (un)caring; correspond → correspondence; friend → friendship, (un)friendly; happy → unhappy, (un)happiness, (un)happily; jealous → jealousy, jealously; kind → unkind, (un)kindness, kindly; marry → marriage, (un)married; nerve → nervous(ly), nervousness; obey → disobey, (dis)obedient(ly), (dis)obedience; person → (im)personal(ly), personality; polite → impolite, (im)politely, (im)politeness; relate → relative(ly), relation, relationship; willing → unwilling, (un)willingness, (un)willingly.

### V2-06 The law and crime (B2-U12)

- **Nhóm từ dễ nhầm:** proof / evidence; suspect / arrest / charge; suspect / accused; decision / verdict; commit / break; rule / law / justice / right; judge / jury; prosecute / persecute; capital punishment / corporal punishment; robber / burglar / thief; vandal / hooligan; sentence / imprison; innocent / guilty; witness / bystander; lawyer / solicitor.
- **Phrasal verbs (14):** back down (nhượng bộ), break out (vượt ngục), bring in (ban hành luật), chase after (đuổi theo), come forward (ra trình báo), get away with (thoát tội), go off (phát nổ; súng cướp cò), hand in (giao nộp), hold up (cướp có vũ khí; làm chậm trễ), let off (tha, phạt nhẹ; cho nổ), look into (điều tra), make off (tẩu thoát), take down (ghi lại), take in (lừa gạt).
- **Phrases & collocations:** account (on account of, take into account, account for), advantage (take advantage of, have an advantage over), blame (be to blame, take the blame, put the blame on), damage (do/cause damage to), fault (at fault, find fault with), intention (have no intention of doing), mistake (make a mistake, mistake sb for sb, by mistake), necessary (necessary for sb to do), order (in order, in order to do, give an order), permission (give/ask for permission to do), purpose (on purpose, purpose of), reason (reason why/for, reason with sb), solution (find/come up with a solution to), wrong (do wrong, go wrong).
- **Word patterns:** accuse sb of; arrest sb for; charge sb with; claim to be/do, claim that; deny sth/doing; doubt sth/that/if; forgive sb for; glimpse sth, catch a glimpse of; guilty of; legal (for sb) to do; make sb do, be made to do; refuse to do/sth; respect sb for, have respect for; threaten to do, threaten sb with.
- **Word formation:** accuse → accused, accusation; addict → addicted, addictive, addiction; convict → convicted, conviction; crime → criminal; evident → evidence, evidently; forge → forgery, forger; honest → dishonest, (dis)honesty, (dis)honestly; investigate → investigative, investigation, investigator; law → lawyer, (un)lawful; murder → murderer; offence → offensive, offend, offender; prison → prisoner, imprison(ed), imprisonment; prove → proof, (un)proven, disprove; rob → robbery, robber; secure → insecure, (in)security; theft → thief.

### V2-07 Health and fitness (B2-U14)

- **Nhóm từ dễ nhầm:** prescription / recipe; operation / surgery; sore / hurt / pain; illness / disease; injured / damaged; thin / slim; remedy / cure / therapy; effect / result; healthy / fit; examine / investigate; infection / pollution; plaster / bandage; ward / clinic; dose / fix; fever / rash.
- **Phrasal verbs (14):** break out (bùng phát), bring on (gây ra bệnh), come down with (mắc bệnh nhẹ), come round/to (tỉnh lại), cut down (on) (cắt giảm), feel up to (đủ sức làm), get over (khỏi bệnh), give up (bỏ), look after (chăm sóc), pass out (ngất), pull through (qua khỏi), put down (an tử vật nuôi), put on (tăng cân), wear off (hết tác dụng thuốc).
- **Phrases & collocations:** alternative (alternative medicine, find an alternative to), appointment (make/break an appointment), bath (have/run a bath), danger (in/out of danger), exercise (do/take exercise), fit (keep fit, fit and healthy), good (do sb good, good for sb), health (in good health, health care), injection (have/give an injection), medicine (take/prescribe medicine, practise medicine), shape (get into/keep in shape), spread (spread to a place).
- **Word patterns:** addicted to; attempt to do; benefit from, a benefit of; complain (to sb) (about), complain of; cope with; inject sth into; lead to; likely to do, it is (un)likely that; need to do/doing, in need of, no need for; operate on; suffer from; tired of; try to do/doing, try and do; worry about, worried that/about/by; worth sth/doing.
- **Word formation:** allergy → allergic; aware → unaware, awareness; benefit → beneficial; comfort → discomfort, (un)comfortable, (un)comfortably; emphasis → emphasise, emphatic; fit → unfit, fitness; ill → illness; inject → injection; injure → injury, injuries; operate → operation, operator, operating, cooperate, cooperation, (un)cooperative; poison → poisonous, poisoning; recover → recovery; strong → strength, strengthen, strongly; surgery → surgeon, surgical(ly); treat → treatment.

### V2-08 Food and drink (B2-U16)

- **Nhóm từ dễ nhầm:** chop / slice / grate; bake / grill / fry / roast / boil; cook / cooker / chef; oven / grill / hob; kitchen / cuisine; lunch / dinner; plate / bowl / saucer / dish; vegetable / vegetarian / vegan; fast food / takeaway; kettle / teapot; freezer / fridge; frozen / freezing; mix / stir / whisk; soft drink / fizzy drink; menu / catalogue.
- **Phrasal verbs (14):** drop in (on) (ghé thăm bất chợt), get on for (gần tới mốc), go off (ôi thiu), go on (tiếp tục), go/come round (ghé nhà), keep on (cứ tiếp tục), leave out (bỏ ra), put off (làm mất hứng), run into (tình cờ gặp), run out of (hết), take to (bắt đầu thích), try out (thử), turn out (hoá ra), turn up (xuất hiện bất ngờ).
- **Phrases & collocations:** cook (a good cook, do the cooking), drink (make sb a drink, drink a toast to), feed (feed on), fill (filled with, full of), food (junk/fast/health food), meal (go out for a meal), note (make a note of), occasion (on occasion, special occasion), recipe (follow a recipe, recipe for disaster), table (lay/clear the table, book a table), wash (do the washing-up, wash the dishes).
- **Word patterns:** associate sth with; careful with/about/of; choose between/to do; compliment sb on; full of; lack sth, lack of, lacking in; offer sb sth/to do; regard sb as; remember to do/doing/that; suggest sth/doing/that; tend to do; wait for/to do, wait and see; willing to do.
- **Word formation:** anxious → anxiously, anxiety; appreciate → (un)appreciative(ly), appreciation; contain → container, content(s); create → creative(ly), creation, creativity, creator; disgust → disgusting, disgusted; grow → growth, grown-up, growing, grown, home-grown, grower; mix → mixed, mixture, mixer; origin → (un)original(ly), originate, originator; prepare → preparation, preparatory, (un)prepared; safe → unsafe, (un)safely, save, safety, saviour, saver; surprise → (un)surprising(ly), surprised; sweet → sweetly, sweetener, sweetness; thorough → thoroughly, thoroughness.

### V2-09 Education and learning (B2-U18)

- **Nhóm từ dễ nhầm:** take / pass; read / study; test / exam; primary / secondary / high; colleague / classmate; prefect / pupil / student; qualifications / qualities; count / measure; degree / certificate / results; speak / talk; lesson / subject; achieve / reach; task / effort; know / recognise; teach / learn.
- **Phrasal verbs (13):** catch on (hiểu ra), come (a)round (to) (đổi ý, bị thuyết phục), cross out (gạch bỏ), dawn on (chợt nhận ra), deal with (xử lý), drop out (of) (bỏ học), get at (ám chỉ), get on with (tiếp tục làm), give in (bỏ cuộc), keep up with (theo kịp), sail through (vượt qua dễ dàng), set out (trình bày rõ), think over (cân nhắc).
- **Phrases & collocations:** attention (pay/attract/draw attention), break (have/take a break, give sb a break), discussion (have a discussion about), exam (take/sit/pass/fail an exam), homework (do your homework), idea (have no idea, bright idea), learn (learn how to do), lesson (double lesson, learn your lesson, teach sb a lesson), mind (make up your mind, bear in mind, in two minds, change your mind, cross your mind), opinion (in my opinion, express an opinion), pass (pass sth to sb, pass an exam), point (see sb's point, there's no point in, make a point of), sense (make sense of, it makes sense to do, sense of humour), suggestion (make/accept a suggestion).
- **Word patterns:** able to do; admire sb for; boast of/about; capable of; congratulate sb on; fail to do; hope to do/that; learn about/to do/by doing; settle for/on; similar to; study sth/for; succeed in; suitable for/to do.
- **Word formation:** academy → academic, academically; attend → attention, (in)attentive(ly), attendance, attendant; behave → behaviour; certify → certificate, certified; educate → education, educator, educational(ly); fail → failure, failing; improve → improvement, improved; intense → intensity, intensify, intensely; literate → illiterate, (il)literacy, literature; reason → (un)reasonable, (un)reasonably, reasoning; revise → revision, revised; scholar → scholarship, scholarly, scholastic; solve → solution, (un)solvable; study → student, studies, studious; teach → teacher, taught; think → thought, (un)thinkable, thoughtful, thoughtless; understand → (mis)understanding, (mis)understood, understandable, understandably.

### V2-10 Weather and the environment (B2-U20)

- **Nhóm từ dễ nhầm:** urban / suburban / rural; smog / fog / smoke / mist; weather / climate; forecast / prediction; waste / litter / rubbish; clean / clear; pour / drizzle / flood; environment / surroundings; wind / air; reservoir / lake / puddle / pond; thunder / lightning; global / worldwide; plain / land / field / desert; extinct / endangered; recycle / reuse.
- **Phrasal verbs (14):** call for (đòi hỏi), call off (huỷ), clear up (trời quang), cut off (cô lập; cắt), die down (lắng xuống), do up (sửa sang), face up to (đối mặt), get (sb) down (làm buồn), put down to (quy cho), put out (dập lửa), set in (bắt đầu và kéo dài), stand for (viết tắt cho), tear down (phá dỡ), throw away (vứt bỏ).
- **Phrases & collocations:** control (lose/take control, out of control), effect (have an effect on, take effect), end (in the end, come to an end, happy ending), floor (on the ground floor), fuss (make a fuss about), long (as long as, long for), look (have a look at, look like), mess (make a mess of, in a mess), responsibility (take responsibility for), shower (take a shower, a light shower of rain), sight (catch/lose sight of, at first sight), waste (a waste of time, industrial waste), weather (weather forecast, under the weather), world (all over the world, world record).
- **Word patterns:** aware of/that; covered in/with; depend on; disappointed with/by, disappointed in sb; expect sth/sb (to do), expect that; familiar with/to; famous for; glance at; hard to do; prevent sth, prevent sb from doing; short of/on; warn sb about/against/of, warn sb not to do, warn (sb) that.
- **Word formation:** accurate → accurately, inaccurate(ly), (in)accuracy; danger → dangerous(ly), endanger, endangered; develop → (un)developed, developing, developer, development; environment → environmental(ly), environmentalist; extreme → extremely, extremity, extremist; freeze → froze, frozen, freezing, freezer; globe → global(ly); great → greatly, greatness; harm → harmful(ly), harmless(ly), (un)harmed; likely → unlikely, likelihood; low → lower, lowness; nature → (un)natural(ly); neighbour → neighbourly, neighbouring, neighbourhood; pollute → (un)polluted, pollution, pollutant; reside → residential, resident, residence; sun → sunny, sunshine.

### V2-11 Money and shopping (B2-U22)

- **Nhóm từ dễ nhầm:** economic / economical; receipt / bill; make / brand; bargain / sale; discount / offer; price / cost; change / cash; wealth / fortune; till / checkout; products / goods; refund / exchange; fake / plastic.
- **Phrasal verbs (14):** bank on (trông cậy), come across (tình cờ thấy/gặp), come by (kiếm được thứ khó kiếm), come into (thừa kế), do without (sống thiếu), get by (xoay xở), get through (tiêu hết), give away (cho không; để lộ), live on (sống nhờ vào), look round (xem quanh), make out (viết séc), make up for (bù đắp), put by (để dành), save up (for) (tiết kiệm dần).
- **Phrases & collocations:** amount (an amount of, amount to), charge (charge sb, in charge of), debt (in debt, clear a debt), demand (in demand, on demand), enough (enough is enough), expense (at sb's expense, go to the expense of), fortune (make/cost a fortune), increase (an increase in, a price increase), least (at least, last but not least), money (make/save/spend money, short of money), notice (take notice of, at short notice), profit (make a profit from), save (save money/time), shopping (do the shopping, window shopping).
- **Word patterns:** afford to do; argue with/about/that; beg sb for/to do; belong to; borrow sth from; charge sb for; demand sth from/that; forget to do/doing/about; lend sth to sb, lend sb sth; pay sb for, pay sth to sb; profit from; save sb from, save sth for; spend sth on.
- **Word formation:** accept → acceptance, accepting, (un)acceptable, (un)acceptably; assist → assistance, assistant; day → daily, everyday; economy → economic, (un)economical(ly), economics, economist; end → endless(ly), ending, unending; expense → (in)expensive(ly), expenses; finance → financial(ly), finances; invest → investment, investor; luxury → luxuries, luxurious(ly); pay → paid, payment, payable; poor → poorly, poverty; real → unreal, really, realise, realisation, reality, realistic(ally); value → (in)valuable, valueless, valuation; wealth → wealthy.

### V2-12 Entertainment (B2-U24)

- **Nhóm từ dễ nhầm:** enjoy / entertain; play / act / star; audition / rehearsal; rehearse / practise; scene / scenery / stage; band / orchestra / group; review / criticism; ticket / fee; novel / fiction; comic / cartoon / comedian; watch / see / look; listen / hear.
- **Phrasal verbs (14):** come (a)round (lại đến dịp), count on (trông cậy), drop off (ngủ gật), drown out (át tiếng), fall for (mắc lừa), get along (with) (hoà hợp), go down (as) (được ghi nhận là), grow on (dần thích), let down (làm thất vọng), name after (đặt tên theo), put on (dàn dựng; trình diễn), show off (khoe khoang), take after (giống người lớn trong nhà), take off (nổi tiếng nhanh).
- **Phrases & collocations:** fun (have fun, make fun of), funny (find sth funny), home (make yourself at home, leave home), impression (give sb the impression, do an impression of, make an impression on), joke (tell/get a joke, joke about), laugh (laugh at, laugh out loud, roar with laughter), part (take part in, part with), party (throw a party), play (play a part/role in), queue (join a queue, queue up), show (put on a show, steal the show, show business), silence (in silence), voice (in a low voice, voice an opinion).
- **Word patterns:** apologise (to sb) for; avoid sth/doing; bound to do; deserve sth/to do; enjoy yourself/sth/doing; happy for sb (to do), happy to do; instead of; like sth/doing/to do, be like; promise to do/sb sth/that; prove to do/sth; say sth (to sb)/that; supposed to do; talented at.
- **Word formation:** act → (in)active(ly), acting, actor, actress, action, (in)activity; amuse → (un)amusing(ly), amusement; bore → boring(ly), bored, boredom; converse → conversation; current → currently; entertain → entertaining, entertainment, entertainer; excite → (un)exciting, excited(ly), excitement; fame → (in)famous(ly); involve → (un)involved, involvement; perform → performing, performance, performer; popular → unpopular, popularly, popularity; suggest → suggested, suggestive(ly), suggestion; vary → (in)variable, (in)variably, varying, varied, various(ly), variation, variety.

### V2-13 Fashion and design (B2-U26)

- **Nhóm từ dễ nhầm:** put on / wear; costume / suit; dye / paint; fit / suit / match; cloth / clothing; blouse / top; design / manufacture; current / new / modern; look / appearance; supply / produce; glimpse / glance; average / everyday.
- **Phrasal verbs (14):** catch on (trở nên thịnh hành), do away with (loại bỏ), draw up (soạn thảo), dress up (diện đồ), go over (xem lại kỹ), grow out of (lớn không vừa; phát triển từ), hand down (truyền lại), line up (xếp hàng), pop in(to) (ghé nhanh), show (a)round (dẫn đi tham quan), take off (cởi), tear up (xé vụn), try on (mặc thử), wear out (sờn, hỏng).
- **Phrases & collocations:** art (work of art, modern art), clothes (try on clothes, clothes line, best clothes), combination (in combination with), compliment (pay sb a compliment), example (set an example, for example), fashion (in/out of fashion, follow fashion), hair (have a haircut, let your hair down), make-up (put on make-up), pattern (checked/striped pattern), style (in style, have style), taste (good/bad taste), tendency (have a tendency to do), trend (follow/set a trend).
- **Word patterns:** advise sb to do/that/on/against; anxious about/to do; criticise sb for; insist on/that; plenty of/to do; prepare for/to do; proud of/to do; refer to, refer sb to; seem to be, it seems that; stare at; use sth for/to do; useful for/to sb.
- **Word formation:** advertise → advertisement, ad(vert), advertising, advertiser; attract → (un)attractive(ly), attraction; beauty → beautiful(ly); decide → decision, (in)decisive(ly), undecided; desire → (un)desirable; enthuse → (un)enthusiastic(ally), enthusiasm, enthusiast; expect → (un)expected(ly), expectation, expectancy; fashion → (un)fashionable, (un)fashionably; like → alike, dislike, unlike, likeness, (un)likeable, liking; produce → product, producer, production, (un)productive(ly); similar → dissimilar(ly), similarity; style → (un)stylish(ly), stylist, stylishness; succeed → success, (un)successful(ly); use → usage, useful(ly), useless(ly), user, (un)usable.

### V2-14 Work and business (B2-U28)

- **Nhóm từ dễ nhầm:** employer / employee / staff; job / work / career; earn / win / gain; raise / rise; wage(s) / salary / pay; commute / deliver; retire / resign; fire / sack / make redundant; overtime / promotion / pension; company / firm / business; union / charity.
- **Phrasal verbs (14):** back out (rút lui khỏi thoả thuận), bring out (tung ra sản phẩm), close down (đóng cửa), see through (to) (theo đến cùng), see to (lo liệu), set to (bắt tay hăng hái), set out (bắt đầu với mục tiêu), set up (thành lập), slow down (chậm lại), speed up (tăng tốc), stand in for (làm thay), take on (tuyển; nhận việc), take over (tiếp quản), turn down (từ chối).
- **Phrases & collocations:** agreement (reach an agreement), arrangement (make an arrangement), business (do business with, on business, small business), complaint (make a complaint, letter of complaint), day (take a day off, day by day), decision (make/reach a decision), duty (on/off duty, a sense of duty), effort (make an effort, put effort into), experience (gain experience in), hold (put sb on hold, hold on), interest (take an interest in, earn interest), interview (job interview), job (apply for a job), work (out of work, place of work).
- **Word patterns:** absent from; apply for/in writing; attach sth to, attached to; begin doing/to do/by doing; depend on; experienced in/at; good for/at/to; qualify as/in; responsible for; specialise in; train to do; work as/at/in/for.
- **Word formation:** add → added, addition, additional(ly); apply → (in)applicable, applied, applicant, application; commerce → commercial(ly); dedicate → dedicated, dedication; effect → (in)effective(ly); employ → (un)employed, (un)employable, (un)employment, employer, employee; help → (un)helpful(ly), helpless(ly), helping, helper; industry → industrial(ly), industrious(ly); machine → machinery; manage → managing, management, manager; meet → met, meeting; profession → (un)professional(ly); qualify → (un)qualified, qualifying, qualification; responsible → irresponsible, (ir)responsibly, (ir)responsibility; supervise → supervision, supervisor; work → working, (un)workable, worker, works.

## 6.3 Phần tham khảo cuối sách đưa vào hệ thống

| Nội dung | Nguồn | Cách dùng trên web |
|---|---|---|
| Động từ bất quy tắc | B1 tr. 182–183, B2 tr. 182–183 | Bảng tra cứu + bộ flashcard "V1–V2–V3", liên kết từ G02, G03, G06 |
| Dạng hiện tại bất quy tắc của *be/have* | B1 tr. 182 | Hộp tra cứu trong G01 |
| Glossary từ vựng chủ đề (định nghĩa + ví dụ) | B1 tr. 184–201, B2 tr. 186–197 | Nguồn định nghĩa tiếng Anh cho thẻ từ |
| Phrasal verbs / Prepositional phrases / Phrases & collocations / Word patterns / Word formation database | B1 tr. 202–214, B2 tr. 198–211 | Trang tra cứu tổng, lọc theo chủ đề và theo động từ gốc |
| Động từ + to V/V-ing đổi nghĩa | B2 tr. 184 | Bảng trong G22.4 |
| Mẫu động từ tường thuật | B2 tr. 185 | Bảng trong G20.5 |
| Khác biệt từ vựng, chính tả Anh–Mỹ | B2 tr. 212 | Thẻ "UK/US" trong từng chủ đề V2 (vd *holiday/vacation, lift/elevator, queue/line*) |


# 7. Ngân hàng câu hỏi

## 7.1 Danh mục dạng câu hỏi

18 dạng câu hỏi dưới đây bao phủ toàn bộ dạng bài xuất hiện trong unit, review, progress test và revision test của hai cuốn (đối chiếu từng unit ở Phụ lục B). Cột "Chấm" quy định cách hệ thống chấm tự động.

| Mã | Dạng câu hỏi | Dạng bài gốc trong sách | Giao diện web | Chấm |
|---|---|---|---|---|
| Q01 | Chọn 1 trong 2 | *Circle the correct word/phrase* (có biến thể "nếu cả hai đúng, chọn cả hai") | Câu có 2 lựa chọn dạng chip trong câu; cho phép chọn nhiều nếu `allow_both = true` | Tự động, khớp tập đáp án |
| Q02 | Trắc nghiệm 4 lựa chọn | *Choose the correct answer* A–D (câu rời hoặc đoạn văn đánh số); B2 có biến thể "nếu không cần từ, chọn D" | `.option` card A–D; dạng đoạn văn hiển thị đoạn bên trái, câu hỏi bên phải | Tự động |
| Q03 | Chọn câu đồng nghĩa | *Choose the sentence (A or B) which means the same* | 2 `.option` card chứa câu | Tự động |
| Q04 | Điền dạng đúng của từ cho sẵn | *Complete using the correct form of the verb in brackets*; *comparative/superlative forms of the words in capitals*; *write a question tag* | Ô nhập trong câu, gợi ý (động từ) hiện sau ô | Tự động, nhiều đáp án chấp nhận (dạng rút gọn/đầy đủ) |
| Q05 | Điền từ trong hộp | *Complete using the (correct form of the) words/phrases/phrasal verbs in the box* | Hộp từ phía trên; kéo thả hoặc gõ; từ đã dùng mờ đi | Tự động; tuỳ chọn `must_change_form` |
| Q06 | Điền từ trong tập giới hạn | *Complete using on, in or at / by or with / will or shall / a, an, the, –; Write a form of must, have to, need…* | Dropdown hoặc chip chọn trong tập cho sẵn | Tự động |
| Q07 | Điền 1 từ (open cloze) | *Write one word in each gap* (đoạn văn có tiêu đề, gap đánh số); *Write a word or short phrase* | Đoạn văn với ô nhập ngắn tại mỗi gap | Tự động, danh sách đáp án chấp nhận |
| Q08 | Viết lại câu với từ khoá | *Complete each second sentence using the word given… Write between two and five words* (B1: đôi khi không giới hạn số từ / *no more than four words*) | Câu gốc, từ khoá in đậm, câu thứ hai có ô nhập; đếm số từ trực tiếp | Tự động: khớp danh sách đáp án sau chuẩn hoá; kiểm tra có chứa từ khoá không đổi dạng và số từ trong giới hạn |
| Q09 | Biến đổi từ | *Use the word given in capitals at the end of each line to form a word that fits*; *Complete by changing the form of the word in capitals*; *Complete using a word formed from the letters given* | Từ gốc in hoa cạnh gap; biến thể "chữ cái xáo trộn" hiển thị ô từng ký tự | Tự động |
| Q10 | Tìm từ thừa | *If a line is correct, put a tick; if there is an extra word, write it / Find the extra word in each line* | Mỗi dòng có nút ✓ "Đúng" hoặc chạm chọn từ thừa | Tự động |
| Q11 | Tìm và sửa lỗi | *Rewrite correctly / Circle the incorrect words and rewrite them / Find ten mistakes / Tick the correct sentences, replace the wrong word* | Chạm chọn đoạn sai rồi nhập sửa; hoặc ô viết lại cả câu | Tự động theo vị trí lỗi + nội dung sửa |
| Q12 | Thay bằng cụm động từ | *Write a phrasal verb in the correct form to replace the words in bold/italics* | Cụm in đậm; ô nhập phrasal verb | Tự động, chấp nhận vị trí tiểu từ hợp lệ (*pick sb up / pick up sb*) |
| Q13 | Ô chữ | *Complete the crossword* | Lưới ô chữ, gợi ý ngang/dọc | Tự động theo từng từ |
| Q14 | Nối | *Match to make sentences / Match the two halves* | Hai cột, kéo nối hoặc chọn chữ cái | Tự động |
| Q15 | Ghép theo nghĩa (bảng A/B) | *Use the words in the box only once to complete the sentences in Table A; the meaning… Table B* | Hai bảng; mỗi từ chỉ dùng 1 lần | Tự động |
| Q16 | Viết câu theo gợi ý/tranh | *Use the prompts to write sentences; Look at the picture/diary…; Rewrite each sentence using so…that; Join…* | Ảnh/lịch + ô viết câu | Bán tự động: khớp mẫu đáp án; sai lệch nhỏ chuyển "cần xem lại" và cho học viên tự đối chiếu với đáp án mẫu |
| Q17 | Trả lời tự do | *Answer the questions using your own ideas; Complete the definitions using your own ideas; Write a question for each answer* | Ô viết tự do | Không chấm điểm; hiển thị đáp án gợi ý; [ĐX] có thể chấm bằng AI theo KP |
| Q18 | Đúng/Sai | *Write Yes or No to answer the questions about each sentence* | 2 nút Yes/No | Tự động |

**Dạng bài đọc hiểu theo ngữ cảnh:** Q02, Q07, Q09, Q10, Q11 có thể gắn với một **đoạn văn** (passage) có tiêu đề. Đoạn văn là thực thể riêng; các câu hỏi gap trỏ vào vị trí trong đoạn.

## 7.2 Các dạng ôn từ vựng bổ sung [ĐX]

Ngoài các bài luyện theo sách, mỗi chủ đề từ vựng sinh tự động các bài ôn từ dữ liệu mục từ:

| Mã | Dạng | Sinh từ | Ví dụ (V2-01) |
|---|---|---|---|
| F01 | Flashcard lật thẻ | Mọi mục từ | Mặt trước *excursion*; mặt sau: (n) chuyến tham quan ngắn, ví dụ |
| F02 | Trắc nghiệm nghĩa Anh → Việt / Việt → Anh | Từ vựng chủ đề | "chuyến đi biển dài" → A voyage B trip C excursion D travel |
| F03 | Chọn từ đúng trong nhóm dễ nhầm | Nhóm *in contrast* (B2) | *The bus ___ to the city centre is two euros.* A fare B fee C ticket → **fare** |
| F04 | Điền tiểu từ của phrasal verb | Phrasal verbs | *We set ___ at dawn.* → **off/out** |
| F05 | Chọn giới từ / collocation | Prepositional phrases, collocations, word patterns | *She's keen ___ photography.* → **on** |
| F06 | Biến đổi từ nhanh | Word formation | *ARRIVE → The ___ of the train was delayed.* → **arrival** |
| F07 | Nghe – chọn từ | Mục từ có audio | Nghe /ˈvɔɪɪdʒ/ → chọn *voyage* |

Mỗi mục từ đi qua hàng đợi ôn lặp lại ngắt quãng (mục 8.3).

## 7.3 Quy tắc chấm tự động

| Mã | Quy tắc |
|---|---|
| CH-01 | Chuẩn hoá trước khi so: bỏ khoảng trắng thừa, không phân biệt hoa/thường, đồng nhất dấu nháy ( ' ’ ), bỏ dấu câu cuối. |
| CH-02 | Mỗi câu có **danh sách đáp án chấp nhận**; dạng rút gọn và đầy đủ được coi như nhau nếu biên tập viên bật `accept_contractions` (*don't = do not*, *I'd = I had/I would* theo ngữ cảnh). |
| CH-03 | Q08 viết lại câu: đáp án phải chứa từ khoá **đúng nguyên dạng**, số từ trong khoảng quy định (dạng rút gọn tính là 2 từ theo quy ước Cambridge), và khớp một đáp án chấp nhận. Sai số từ hoặc đổi dạng từ khoá báo lỗi riêng. Có thể chấm 2 điểm/câu, 1 điểm cho từng nửa đúng (theo thang điểm Review của sách: 2 điểm/câu). |
| CH-04 | Q09 biến đổi từ: sai chính tả là sai; giải thích nêu loại từ cần (danh từ/tính từ/phủ định/số nhiều). |
| CH-05 | Q10: dòng đúng phải chọn ✓; dòng sai phải chọn đúng từ thừa. |
| CH-06 | Q11: đúng khi xác định đúng vị trí lỗi và nội dung sửa nằm trong danh sách chấp nhận. |
| CH-07 | Q16 không khớp chính xác → trạng thái "Cần xem lại", không trừ điểm, hiện đáp án mẫu để học viên tự đánh dấu đúng/sai. |
| CH-08 | Q17 không tính điểm và không tính vào % hoàn thành đúng. |
| CH-09 | Thang điểm Review/Progress Test theo sách: phần lớn câu 1 điểm, câu viết lại với từ khoá 2 điểm. Tổng điểm hiển thị dạng "x/50" và %. |
| CH-10 | Mỗi câu sai ghi một bản ghi lỗi gắn KP và dạng câu hỏi để thống kê điểm yếu. |

## 7.4 Cấu trúc một câu hỏi (trường dữ liệu)

| Trường | Bắt buộc | Mô tả |
|---|---|---|
| `id` | Có | Mã duy nhất, vd `B2-U13-C-05` (sách-unit-bài-câu) với câu nhập từ sách; `ORG-G14-0123` với câu tự soạn |
| `type` | Có | Q01…Q18 |
| `exercise_id` | Có | Bài luyện chứa câu |
| `stem` | Có | Nội dung câu, gap đánh dấu bằng `{{1}}` |
| `options` | Theo dạng | Danh sách lựa chọn (Q01–Q03, Q06, Q14, Q15) |
| `keyword` | Q08 | Từ khoá |
| `word_limit` | Q08 | `{min: 2, max: 5}` |
| `base_word` | Q09 | Từ gốc in hoa |
| `answers` | Có (trừ Q17) | Danh sách đáp án chấp nhận theo từng gap |
| `explanation_vi` | Có | Giải thích tiếng Việt, nêu quy tắc và KP |
| `kp_ids` | Có | ≥ 1 mã KP (vd `G14.2`) hoặc mã mục từ (vd `V2-07.PV.pass_out`) |
| `level` | Có | B1 / B2 |
| `difficulty` | Có | 1–3 (theo thứ tự bài trong unit: đầu unit = 1, cuối unit = 3) |
| `source_ref` | Có | `B1-U22-E-3` (câu từ sách) hoặc `ORIGINAL` |
| `license_status` | Có | `original` / `licensed` / `internal_only` |
| `passage_id` | Không | Đoạn văn chứa câu |
| `media` | Không | Ảnh (Q16, Q13), audio |
| `status` | Có | draft / in_review / published / archived |

# 8. Luồng người dùng và cơ chế học

## 8.1 Luồng tổng quát

```
Đăng nhập → Trang Ngữ pháp & Từ vựng
  ├─ Chưa có lộ trình → Kiểm tra xếp lớp (30 câu, ~15 phút) → Gợi ý lộ trình → Chọn lộ trình
  └─ Đã có lộ trình → "Học tiếp" bài đang dở
Bài học ngữ pháp:
  Lý thuyết KP1 → Kiểm tra nhanh KP1 → … → KPn → Luyện tập A, B, C… → Tổng kết
     └─ sai ≥ 50% kiểm tra nhanh của một KP → gợi ý đọc lại KP đó trước khi luyện tập
Bài học từ vựng:
  Tab Từ chủ đề → Phrasal verbs → Cụm cố định → Word patterns → Word formation (học thẻ) → Luyện tập theo sách → Tổng kết
Sau mỗi nhóm unit → Review (mở khi đã hoàn thành các unit thuộc review)
Sau nửa sách / cuối sách → Progress Test → báo cáo theo chủ điểm
```

## 8.2 Mở khoá và hoàn thành

| Mã | Quy tắc |
|---|---|
| LT-01 | Lộ trình theo sách: unit mở lần lượt; unit kế tiếp mở khi unit trước đạt **≥ 60%** phần luyện tập. Học viên có thể bấm "Học vượt" và làm bài kiểm tra nhanh của unit (10 câu); đạt ≥ 80% thì đánh dấu hoàn thành. |
| LT-02 | Lộ trình theo chủ điểm: các chủ điểm mở tự do; trong một chủ điểm, phần B2 mở khi phần B1 tương ứng đạt ≥ 60% hoặc kiểm tra xếp lớp đánh dấu đã nắm. |
| LT-03 | Review mở khi hoàn thành mọi unit nó bao phủ (B1: 3 unit; B2: 2 unit). Progress Test B1 mở sau U21/U42, B2 sau U14/U28. |
| LT-04 | Bài học "Hoàn thành" khi đã xem hết lý thuyết và làm xong mọi bài luyện có chấm điểm; "Thành thạo" khi điểm ≥ 80%. |
| LT-05 | Làm lại không giới hạn; lưu điểm cao nhất và điểm lần gần nhất; XP chỉ cộng đủ ở lần đầu hoàn thành, các lần sau cộng 20%. |

## 8.3 Mức nắm vững và ôn tập

- **Mức nắm vững KP** = tỷ lệ đúng có trọng số thời gian của 20 lần trả lời gần nhất gắn KP đó; hiển thị 4 mức: Chưa học / Đang học (< 60%) / Khá (60–79%) / Thành thạo (≥ 80%).
- **Sổ lỗi sai**: mọi câu sai vào sổ, nhóm theo chủ điểm; nút "Luyện lại câu sai" tạo bài 10 câu (câu sai cũ + câu mới cùng KP).
- **Ôn từ vựng lặp lại ngắt quãng**: mỗi mục từ có hộp Leitner 1–5 (ôn sau 1, 2, 4, 8, 16 ngày); trả lời đúng lên hộp, sai về hộp 1. Mỗi ngày tối đa 30 thẻ ôn + 10 thẻ mới (cấu hình được).
- **Gợi ý cá nhân**: trang chủ module hiển thị 3 KP yếu nhất và số thẻ đến hạn ôn.

## 8.4 XP [ĐX, đồng bộ với module Video]

| Hoạt động | XP |
|---|---|
| Hoàn thành bài học ngữ pháp/từ vựng lần đầu | 20 + 1 XP/câu đúng |
| Review | 30 + 1 XP/điểm |
| Progress Test | 50 + 1 XP/điểm |
| Phiên ôn thẻ từ (≥ 10 thẻ) | 10 |
| Luyện lại câu sai (≥ 80% đúng) | 10 |

# 9. Màn hình và chức năng

| Mã | Màn hình | Nội dung chính | Component (design system) |
|---|---|---|---|
| SC-01 | Trang module `/ngu-phap` | Tabs **Lộ trình B1 / Lộ trình B2 / Theo chủ điểm / Từ vựng**; thẻ "Học tiếp"; 3 KP yếu; số thẻ đến hạn; thanh tiến độ tổng | `.tabs`, `.card`, `.progress`, `.badge` (B1, B2) |
| SC-02 | Danh sách unit / chủ điểm | Mỗi dòng: mã, tên, trạng thái (khoá/đang học/hoàn thành/thành thạo), % điểm, số câu; Review/Progress Test xen giữa | `.card`, `.badge`, icon khoá |
| SC-03 | Bài học ngữ pháp | Cột trái mục lục KP; giữa: lý thuyết (bảng cấu trúc, ví dụ, ✓/✗), kiểm tra nhanh; nút "Bắt đầu luyện tập" | `.tabs`, bảng, `.option` |
| SC-04 | Làm bài luyện | Thanh tiến độ "Câu 3/10"; thân câu theo dạng Q01–Q18; nút **Kiểm tra**; kết quả đúng/sai tô màu trạng thái + giải thích; nút **Câu tiếp**; nút **Báo lỗi câu hỏi** | `.option`, input, `.btn`, `.toast` |
| SC-05 | Kết quả bài | Điểm, XP, KP yếu, danh sách câu sai, "Làm lại", "Bài tiếp theo" | `.progress`, `.card` |
| SC-06 | Bài học từ vựng | 5 tab thành phần; danh sách mục từ dạng thẻ (từ, loại từ, IPA, nghĩa, ví dụ, nút loa, nút ★ lưu); nút "Học thẻ" và "Luyện tập" | `.tabs`, `.card`, `.toggle` (hiện nghĩa) |
| SC-07 | Flashcard / ôn tập | Lật thẻ, nút "Chưa nhớ / Nhớ"; dạng F02–F07 | `.card`, `.btn` |
| SC-08 | Review / Progress Test | Chế độ thi: không hiện đáp án từng câu, có đồng hồ (tuỳ chọn), nộp bài 1 lần, báo cáo theo phần và theo chủ điểm | `.dialog` xác nhận nộp |
| SC-09 | Sổ lỗi sai | Lọc theo chủ điểm, dạng câu, thời gian; "Luyện lại" | `.tabs`, `.card` |
| SC-10 | Tra cứu | Động từ bất quy tắc, phrasal verbs, word patterns, word formation, Anh–Mỹ; tìm kiếm, lọc theo chủ đề | input tìm kiếm, bảng |
| SC-11 | Kiểm tra xếp lớp | 30 câu trộn chủ điểm; kết quả gợi ý lộ trình và các chủ điểm đã nắm | `.progress`, `.option` |
| CMS-01 | Quản lý nội dung | Danh sách bài học/KP/bài luyện/câu hỏi; bộ lọc theo sách-unit, chủ điểm, trạng thái, `license_status`; nhập hàng loạt từ CSV/JSON; xem trước như học viên; quy trình draft → review → published | (giao diện quản trị) |
| CMS-02 | Báo cáo độ bao phủ | Ma trận unit sách × số câu đã xuất bản × số KP có câu hỏi; cảnh báo KP chưa có câu | bảng |

# 10. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-01 | Mỗi câu hỏi phải gắn ≥ 1 KP hoặc mục từ; câu không gắn không được xuất bản. |
| BR-02 | Mỗi KP phải có ≥ 5 câu hỏi đã xuất bản trước khi bài học chứa nó được mở cho học viên. |
| BR-03 | Mỗi unit sách phải có đủ các bài luyện theo đúng danh mục dạng bài ở Phụ lục B (số bài, dạng, thứ tự); CMS-02 cảnh báo nếu thiếu. |
| BR-04 | Câu có `license_status = internal_only` chỉ hiển thị cho tài khoản nội bộ/thử nghiệm, không hiển thị cho học viên công khai. |
| BR-05 | Review và Progress Test chỉ dùng câu hỏi thuộc các unit nó bao phủ (theo Phụ lục A). |
| BR-06 | Không hiện đáp án trong chế độ thi cho đến khi nộp bài. |
| BR-07 | Giải thích phải viết bằng tiếng Việt, nêu rõ quy tắc và mã KP; câu trắc nghiệm phải giải thích vì sao các phương án nhiễu sai khi phương án đó là lỗi phổ biến. |
| BR-08 | Bài học hiển thị ví dụ ✓/✗ cho mọi mục *Watch out!* của sách. |
| BR-09 | Từ vựng: mỗi mục từ có tối thiểu loại từ, nghĩa tiếng Việt, 1 câu ví dụ, phát âm (audio TTS hoặc ghi âm); thiếu trường nào không xuất bản. |
| BR-10 | Báo lỗi câu hỏi từ học viên tạo phiếu cho người duyệt; câu có ≥ 3 báo lỗi chưa xử lý tự ẩn tạm thời. |
| BR-11 | Thay đổi đáp án của câu đã xuất bản không làm thay đổi điểm lịch sử; hệ thống ghi phiên bản câu hỏi. |

# 11. Đối tượng dữ liệu

## 11.1 Danh sách thực thể

| Thực thể | Trường chính |
|---|---|
| `Track` | id, code (B1, B2, TOPIC), name, order |
| `GrammarTopic` | id, code (G01…G25), name_vi, name_en, description, order |
| `VocabTopic` | id, code (V1-01…V2-14), name_vi, name_en, level, ielts_topics[] |
| `Lesson` | id, track_id, topic_id (grammar hoặc vocab), source_ref (B1-U4), title, type (grammar/vocab), order, page_range |
| `KnowledgePoint` | id, code (G01.4), lesson_id, title, content_md, level |
| `WatchOut` | id, kp_id, wrong_example, correct_example, note |
| `VocabEntry` | id, vocab_topic_id, section (TOPIC/CONTRAST/PV/PREP/COLLOC/PATTERN/WF), headword, pos, meaning_vi, definition_en, example, ipa, audio_url, group_key (nhóm dễ nhầm), base_word (WF) |
| `Exercise` | id, lesson_id hoặc assessment_id, label (A, B…), type (Q01…Q18), instruction_vi, instruction_en, order, source_ref |
| `Passage` | id, title, body_md (gap đánh dấu) |
| `Question` | các trường ở mục 7.4 |
| `Assessment` | id, kind (REVIEW/PROGRESS/REVISION/PLACEMENT), source_ref (B2-R7), covered_lesson_ids[], total_points, time_limit |
| `Attempt` | id, user_id, exercise_id hoặc assessment_id, started_at, submitted_at, score, max_score |
| `Answer` | id, attempt_id, question_id, question_version, response, is_correct, points |
| `MasteryKP` | user_id, kp_id, score, last_practised_at, level |
| `ReviewCard` | user_id, vocab_entry_id, box (1–5), due_at |
| `MistakeLog` | user_id, question_id, kp_id, created_at, resolved_at |
| `QuestionReport` | id, question_id, user_id, reason, status |

## 11.2 Sơ đồ quan hệ

```mermaid
erDiagram
  Track ||--o{ Lesson : gom
  GrammarTopic ||--o{ Lesson : "gom bài ngữ pháp"
  VocabTopic ||--o{ Lesson : "gom bài từ vựng"
  VocabTopic ||--o{ VocabEntry : chua
  Lesson ||--o{ KnowledgePoint : gom
  KnowledgePoint ||--o{ WatchOut : co
  Lesson ||--o{ Exercise : co
  Assessment ||--o{ Exercise : co
  Exercise ||--o{ Question : gom
  Passage ||--o{ Question : "ngu canh"
  Question }o--o{ KnowledgePoint : "gan KP"
  Question }o--o{ VocabEntry : "gan muc tu"
  Attempt ||--o{ Answer : gom
  Question ||--o{ Answer : "duoc tra loi"
  KnowledgePoint ||--o{ MasteryKP : "theo doi"
  VocabEntry ||--o{ ReviewCard : "on tap"
```

# 12. Use case

## 12.1 Danh sách use case

| Mã | Use case | Tác nhân |
|---|---|---|
| UC-01 | Làm kiểm tra xếp lớp và chọn lộ trình | Học viên |
| UC-02 | Học bài ngữ pháp (lý thuyết + kiểm tra nhanh) | Học viên |
| UC-03 | Làm bài luyện tập và xem giải thích | Học viên, Hệ thống chấm |
| UC-04 | Học bài từ vựng và lưu từ | Học viên |
| UC-05 | Ôn thẻ từ đến hạn | Học viên |
| UC-06 | Làm Review / Progress Test | Học viên |
| UC-07 | Luyện lại câu sai từ sổ lỗi | Học viên |
| UC-08 | Tra cứu bảng tham khảo | Học viên, Khách |
| UC-09 | Báo lỗi câu hỏi | Học viên |
| UC-10 | Nhập/soạn câu hỏi, gắn KP | Biên tập viên |
| UC-11 | Duyệt và xuất bản nội dung | Người duyệt |
| UC-12 | Xem báo cáo độ bao phủ | Biên tập viên, Quản trị |

## 12.2 Đặc tả use case chính

### UC-03 Làm bài luyện tập

- **Tiền điều kiện:** học viên đăng nhập, bài học đã mở.
- **Luồng chính:** (1) Học viên chọn bài luyện A. (2) Hệ thống hiển thị hướng dẫn tiếng Việt kèm hướng dẫn gốc tiếng Anh và câu 1. (3) Học viên trả lời, bấm **Kiểm tra**. (4) Hệ thống chấm theo mục 7.3, tô xanh/đỏ, hiện đáp án đúng và giải thích, ghi `Answer` và cập nhật `MasteryKP`. (5) Học viên bấm **Câu tiếp**; lặp đến hết. (6) Hệ thống hiện kết quả bài, cộng XP, ghi câu sai vào `MistakeLog`.
- **Luồng phụ:** 3a. Học viên bấm **Gợi ý** → hiện quy tắc KP liên quan, câu đó tính 50% điểm. 3b. Q08 vượt số từ → cảnh báo trước khi chấm, không trừ lượt. 4a. Q16 không khớp → trạng thái "Cần xem lại", học viên tự đánh dấu.
- **Hậu điều kiện:** tiến độ bài học, mức nắm vững KP, XP được cập nhật.

### UC-05 Ôn thẻ từ đến hạn

- **Luồng chính:** (1) Trang module hiển thị "12 thẻ đến hạn". (2) Học viên bấm **Ôn ngay**. (3) Hệ thống trộn dạng F01–F06 theo phần của mục từ (vd mục word formation dùng F06). (4) Sau mỗi thẻ cập nhật hộp Leitner. (5) Kết thúc phiên hiện số thẻ nhớ/chưa nhớ, cộng XP.

### UC-06 Làm Review / Progress Test

- **Luồng chính:** (1) Học viên mở Review (đã mở khoá). (2) Hộp thoại xác nhận: số câu, tổng điểm, thời gian gợi ý. (3) Học viên làm tất cả phần, có thể quay lại câu trước. (4) Bấm **Nộp bài** → xác nhận. (5) Hệ thống chấm, hiện điểm theo phần (A, B, C…) và theo chủ điểm, danh sách câu sai có giải thích.
- **Ngoại lệ:** mất kết nối → câu trả lời lưu cục bộ và đồng bộ lại; quá thời gian (nếu bật) → tự nộp.

### UC-10 Nhập/soạn câu hỏi

- **Luồng chính:** (1) Biên tập viên chọn bài học `B2-U13`, tạo bài luyện C dạng Q06. (2) Nhập hướng dẫn, các câu, đáp án chấp nhận, giải thích, gắn KP. (3) Chọn `source_ref` và `license_status`. (4) Xem trước như học viên. (5) Gửi duyệt.
- **Nhập hàng loạt:** tải file CSV/JSON theo mẫu trường mục 7.4; hệ thống kiểm tra thiếu trường bắt buộc, KP không tồn tại, gap không khớp đáp án; báo lỗi theo dòng.

# 13. Yêu cầu phi chức năng

| Mã | Yêu cầu |
|---|---|
| NFR-01 | Chấm một câu và trả kết quả < 300 ms (chấm phía máy chủ, có thể chấm trước phía trình duyệt cho Q01–Q06). |
| NFR-02 | Giao diện responsive theo design system; mọi dạng câu hỏi làm được trên điện thoại (ô chữ Q13 có chế độ danh sách thay lưới trên màn hình hẹp). |
| NFR-03 | Đáp án không gửi xuống trình duyệt trong chế độ thi. |
| NFR-04 | Lưu tiến độ tự động sau mỗi câu; làm tiếp được trên thiết bị khác. |
| NFR-05 | Hỗ trợ bàn phím: Enter để kiểm tra, phím 1–4 chọn đáp án, Tab chuyển ô. |
| NFR-06 | Truy cập được (WCAG AA): đúng/sai không chỉ dựa vào màu, có biểu tượng ✓/✗. |

# 14. Kế hoạch nội dung và nhập liệu

## 14.1 Khối lượng ước tính

| Hạng mục | Số lượng |
|---|---|
| Bài học ngữ pháp | 42 (28 B1 + 14 B2), 108 KP |
| Bài học từ vựng | 28 |
| Mục từ (flashcard) | ~ 420 từ chủ đề B1 + ~ 190 nhóm từ dễ nhầm B2 (~ 470 từ), ~ 310 phrasal verb, ~ 270 cụm giới từ/collocation, ~ 450 word pattern, ~ 350 từ gốc word formation (~ 900 dạng từ) |
| Bài luyện theo sách | ~ 535 bài trong unit, review, progress test (Phụ lục B) + ~ 70 bài trong 14 revision test |
| Câu hỏi | ~ 5.000 câu nếu phủ đủ số câu mỗi bài như sách (mỗi bài 6–15 câu) |

## 14.2 Quy trình nhập liệu đề xuất

1. **Tách nội dung:** dùng bản OCR đã có làm nguồn tham chiếu cho biên tập viên (bản OCR có lỗi nhận dạng, đặc biệt ở bảng hai cột và tiêu đề bài tập in màu nhạt; phải đối chiếu với PDF).
2. **Biên tập lý thuyết:** viết bài học tiếng Việt theo bảng KP ở mục 5, mỗi KP kèm ví dụ ✓/✗.
3. **Soạn câu hỏi:** với mỗi bài trong Phụ lục B, tạo bài luyện cùng dạng, cùng số câu, cùng KP. Hai phương án nội dung câu (chủ dự án chọn, xem câu hỏi mở Q-01):
   - **Phương án A – câu tự soạn** (`license_status = original`): soạn câu mới cùng cấu trúc, cùng điểm kiểm tra. An toàn khi web công khai.
   - **Phương án B – nhập nguyên văn từ sách** (`licensed` hoặc `internal_only`): chỉ dùng khi đã có giấy phép của Macmillan, hoặc giới hạn cho học nội bộ.
4. **Kiểm thử chéo:** người duyệt làm thử toàn bộ bài; báo cáo CMS-02 phải đạt 100% unit có đủ bài luyện và 100% KP có ≥ 5 câu.
5. **Phát hành theo đợt:** Đợt 1: B1-U1 → U21 + V1-01…V1-07; Đợt 2: B1 còn lại; Đợt 3: B2-U1 → U14; Đợt 4: B2 còn lại + lộ trình theo chủ điểm.

# 15. Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng |
|---|---|---|
| Q-01 | Web dùng công khai/thương mại hay nội bộ? Có xin phép Macmillan để dùng nguyên văn bài tập không? | Quyết định phương án nội dung ở 14.2 và cờ `license_status` |
| Q-02 | Có chấm câu viết tự do (Q16, Q17) bằng AI không? | Chi phí, độ chính xác |
| Q-03 | Lộ trình mặc định cho người mới là theo sách hay theo chủ điểm? | Trang chủ module |
| Q-04 | Có cần audio giọng thật cho từ vựng hay dùng TTS? | Chi phí sản xuất |
| Q-05 | Có giới hạn tính năng cho tài khoản miễn phí (vd chỉ mở chủ điểm G01–G05)? | Liên kết module thanh toán |

# Phụ lục A. Bảng đối chiếu độ bao phủ

Bảng này liệt kê **mọi** unit, review, bài kiểm tra và phần tham khảo của hai cuốn sách, kèm vị trí tương ứng trong module. Cột "Trạng thái" là trạng thái thiết kế trong tài liệu này (✓ = đã có chủ điểm/chủ đề, điểm kiến thức hoặc danh sách mục từ, và danh mục dạng bài ở Phụ lục B).

## A.1 Destination B1 – 42 unit

| Unit | Loại | Tên unit trong sách | Trang | Vị trí trong module | Trạng thái |
|---|---|---|---|---|---|
| B1-U1 | Ngữ pháp | Present simple, present continuous, stative verbs | 6 | G01 (KP G01.1–G01.5) | ✓ |
| B1-U2 | Ngữ pháp | Past simple, past continuous, used to | 9 | G03 (G03.1, G03.2, G03.5) | ✓ |
| B1-U3 | Từ vựng | Fun and games | 12 | V1-01 | ✓ |
| B1-U4 | Ngữ pháp | Present perfect simple, present perfect continuous | 18 | G02 (G02.1–G02.4) | ✓ |
| B1-U5 | Ngữ pháp | Past perfect simple, past perfect continuous | 21 | G03 (G03.3, G03.4) | ✓ |
| B1-U6 | Từ vựng | Learning and doing | 24 | V1-02 | ✓ |
| B1-U7 | Ngữ pháp | Future time (present continuous, will, be going to, present simple) | 30 | G04 (G04.1–G04.4) | ✓ |
| B1-U8 | Ngữ pháp | Prepositions of time and place | 33 | G05 (G05.1–G05.3) | ✓ |
| B1-U9 | Từ vựng | Coming and going | 36 | V1-03 | ✓ |
| B1-U10 | Ngữ pháp | The passive 1 | 42 | G06 (G06.1, G06.3) | ✓ |
| B1-U11 | Ngữ pháp | The passive 2 | 45 | G06 (G06.2, G06.3) | ✓ |
| B1-U12 | Từ vựng | Friends and relations | 48 | V1-04 | ✓ |
| B1-U13 | Ngữ pháp | Countable and uncountable nouns | 54 | G09 (G09.1–G09.4) | ✓ |
| B1-U14 | Ngữ pháp | Articles | 57 | G10 (G10.1–G10.5) | ✓ |
| B1-U15 | Từ vựng | Buying and selling | 60 | V1-05 | ✓ |
| B1-U16 | Ngữ pháp | Pronouns and possessive determiners | 66 | G11 (G11.1–G11.3) | ✓ |
| B1-U17 | Ngữ pháp | Relative clauses | 69 | G12 (G12.1–G12.3) | ✓ |
| B1-U18 | Từ vựng | Inventions and discoveries | 72 | V1-06 | ✓ |
| B1-U19 | Ngữ pháp | Modals 1: ability, permission, advice | 78 | G13 (G13.1–G13.4) | ✓ |
| B1-U20 | Ngữ pháp | Modals 2: obligation, probability, possibility | 81 | G14 (G14.1–G14.3) | ✓ |
| B1-U21 | Từ vựng | Sending and receiving | 84 | V1-07 | ✓ |
| B1-U22 | Ngữ pháp | Modals 3: the modal perfect | 94 | G15 (G15.1–G15.4) | ✓ |
| B1-U23 | Ngữ pháp | Questions, question tags, indirect questions | 97 | G16 (G16.1–G16.4) | ✓ |
| B1-U24 | Từ vựng | People and daily life | 100 | V1-08 | ✓ |
| B1-U25 | Ngữ pháp | So and such, too and enough | 106 | G17 (G17.1–G17.3) | ✓ |
| B1-U26 | Ngữ pháp | Comparatives and superlatives | 109 | G18 (G18.1–G18.3) | ✓ |
| B1-U27 | Từ vựng | Working and earning | 112 | V1-09 | ✓ |
| B1-U28 | Ngữ pháp | Conditionals 1 (zero, first, second) | 118 | G19 (G19.1–G19.4) | ✓ |
| B1-U29 | Ngữ pháp | Conditionals 2 (third) | 121 | G19 (G19.5) | ✓ |
| B1-U30 | Từ vựng | Body and lifestyle | 124 | V1-10 | ✓ |
| B1-U31 | Ngữ pháp | Reported speech | 130 | G20 (G20.1, G20.2, G20.5) | ✓ |
| B1-U32 | Ngữ pháp | Reported questions, orders, requests | 133 | G20 (G20.3, G20.4) | ✓ |
| B1-U33 | Từ vựng | Creating and building | 136 | V1-11 | ✓ |
| B1-U34 | Ngữ pháp | Direct and indirect objects | 142 | G08 (G08.1–G08.3) | ✓ |
| B1-U35 | Ngữ pháp | wish | 145 | G21 (G21.1, G21.2) | ✓ |
| B1-U36 | Từ vựng | Nature and the universe | 148 | V1-12 | ✓ |
| B1-U37 | Ngữ pháp | -ing and infinitive | 154 | G22 (G22.1–G22.4) | ✓ |
| B1-U38 | Ngữ pháp | Both, either, neither, so, nor | 157 | G23 (G23.1, G23.2) | ✓ |
| B1-U39 | Từ vựng | Laughing and crying | 160 | V1-13 | ✓ |
| B1-U40 | Ngữ pháp | Connectives (time words, although, in spite of/despite, however, unless) | 166 | G24 (G24.1–G24.4), G04.6, G19.7 | ✓ |
| B1-U41 | Ngữ pháp | The causative | 169 | G07 (G07.1, G07.2) | ✓ |
| B1-U42 | Từ vựng | Problems and solutions | 172 | V1-14 | ✓ |

## A.2 Destination B2 – 28 unit

| Unit | Loại | Tên unit trong sách | Trang | Vị trí trong module | Trạng thái |
|---|---|---|---|---|---|
| B2-U1 | Ngữ pháp | Present time: present simple, present continuous, present perfect simple & continuous, stative verbs | 6 | G01, G02 | ✓ |
| B2-U2 | Từ vựng | Travel and transport | 12 | V2-01 | ✓ |
| B2-U3 | Ngữ pháp | Past time: past simple, past continuous, past perfect simple & continuous, would, used to, be/get used to | 18 | G03 (G03.1–G03.7) | ✓ |
| B2-U4 | Từ vựng | Hobbies, sport and games | 24 | V2-02 | ✓ |
| B2-U5 | Ngữ pháp | Future time / present tenses in time clauses / prepositions of time and place | 30 | G04 (G04.1–G04.7), G05.4 | ✓ |
| B2-U6 | Từ vựng | Science and technology | 36 | V2-03 | ✓ |
| B2-U7 | Ngữ pháp | Articles / countable and uncountable nouns / quantifiers | 42 | G10, G09 | ✓ |
| B2-U8 | Từ vựng | The media | 48 | V2-04 | ✓ |
| B2-U9 | Ngữ pháp | Conditionals: zero, first, second, third, mixed, inverted / unless, in case, as/so long as, provided (that) | 54 | G19 (G19.1–G19.7) | ✓ |
| B2-U10 | Từ vựng | People and society | 60 | V2-05 | ✓ |
| B2-U11 | Ngữ pháp | Comparatives and superlatives / so, such, enough, too | 66 | G18, G17 | ✓ |
| B2-U12 | Từ vựng | The law and crime | 72 | V2-06 | ✓ |
| B2-U13 | Ngữ pháp | Modals: ability, permission, advice, criticism, obligation and necessity, degrees of certainty | 78 | G13, G14, G15 | ✓ |
| B2-U14 | Từ vựng | Health and fitness | 84 | V2-07 | ✓ |
| B2-U15 | Ngữ pháp | The passive / the causative / direct and indirect objects | 94 | G06 (G06.2–G06.5), G07 (G07.2, G07.3), G08.2 | ✓ |
| B2-U16 | Từ vựng | Food and drink | 100 | V2-08 | ✓ |
| B2-U17 | Ngữ pháp | -ing form or infinitive / prefer, would rather, had better / infinitives of purpose | 106 | G22 (G22.1–G22.6) | ✓ |
| B2-U18 | Từ vựng | Education and learning | 112 | V2-09 | ✓ |
| B2-U19 | Ngữ pháp | Questions / question tags / indirect questions | 118 | G16 (G16.1–G16.4) | ✓ |
| B2-U20 | Từ vựng | Weather and the environment | 124 | V2-10 | ✓ |
| B2-U21 | Ngữ pháp | Reported speech / reported questions / reporting verbs | 130 | G20 (G20.1–G20.3, G20.5) | ✓ |
| B2-U22 | Từ vựng | Money and shopping | 136 | V2-11 | ✓ |
| B2-U23 | Ngữ pháp | Relative clauses / participles | 142 | G12 (G12.1–G12.5) | ✓ |
| B2-U24 | Từ vựng | Entertainment | 148 | V2-12 | ✓ |
| B2-U25 | Ngữ pháp | Unreal past, wishes / contrast | 154 | G21 (G21.1–G21.3), G24 (G24.2–G24.4) | ✓ |
| B2-U26 | Từ vựng | Fashion and design | 160 | V2-13 | ✓ |
| B2-U27 | Ngữ pháp | Inversions / possessives | 166 | G25, G23.2–G23.3, G11.2, G11.4–G11.5 | ✓ |
| B2-U28 | Từ vựng | Work and business | 172 | V2-14 | ✓ |

## A.3 Review, Progress Test, Revision Test

| Mã sách | Bao phủ unit | Trang | Thực thể trong module | Trạng thái |
|---|---|---|---|---|
| B1-R1 | U1–3 | 16–17 | Assessment REVIEW `B1-R1` | ✓ |
| B1-R2 | U4–6 | 28–29 | Assessment REVIEW `B1-R2` | ✓ |
| B1-R3 | U7–9 | 40–41 | Assessment REVIEW `B1-R3` | ✓ |
| B1-R4 | U10–12 | 52–53 | Assessment REVIEW `B1-R4` | ✓ |
| B1-R5 | U13–15 | 64–65 | Assessment REVIEW `B1-R5` | ✓ |
| B1-R6 | U16–18 | 76–77 | Assessment REVIEW `B1-R6` | ✓ |
| B1-R7 | U19–21 | 88–89 | Assessment REVIEW `B1-R7` | ✓ |
| B1-R8 | U22–24 | 104–105 | Assessment REVIEW `B1-R8` | ✓ |
| B1-R9 | U25–27 | 116–117 | Assessment REVIEW `B1-R9` | ✓ |
| B1-R10 | U28–30 | 128–129 | Assessment REVIEW `B1-R10` | ✓ |
| B1-R11 | U31–33 | 140–141 | Assessment REVIEW `B1-R11` | ✓ |
| B1-R12 | U34–36 | 152–153 | Assessment REVIEW `B1-R12` | ✓ |
| B1-R13 | U37–39 | 164–165 | Assessment REVIEW `B1-R13` | ✓ |
| B1-R14 | U40–42 | 176–177 | Assessment REVIEW `B1-R14` | ✓ |
| B1-PT1 | U1–21 | 90–93 | Assessment PROGRESS `B1-PT1` | ✓ |
| B1-PT2 | U22–42 | 178–181 | Assessment PROGRESS `B1-PT2` | ✓ |
| B2-R1 | U1–2 | 16–17 | Assessment REVIEW `B2-R1` | ✓ |
| B2-R2 | U3–4 | 28–29 | Assessment REVIEW `B2-R2` | ✓ |
| B2-R3 | U5–6 | 40–41 | Assessment REVIEW `B2-R3` | ✓ |
| B2-R4 | U7–8 | 52–53 | Assessment REVIEW `B2-R4` | ✓ |
| B2-R5 | U9–10 | 64–65 | Assessment REVIEW `B2-R5` | ✓ |
| B2-R6 | U11–12 | 76–77 | Assessment REVIEW `B2-R6` | ✓ |
| B2-R7 | U13–14 | 88–89 | Assessment REVIEW `B2-R7` | ✓ |
| B2-R8 | U15–16 | 104–105 | Assessment REVIEW `B2-R8` | ✓ |
| B2-R9 | U17–18 | 116–117 | Assessment REVIEW `B2-R9` | ✓ |
| B2-R10 | U19–20 | 128–129 | Assessment REVIEW `B2-R10` | ✓ |
| B2-R11 | U21–22 | 140–141 | Assessment REVIEW `B2-R11` | ✓ |
| B2-R12 | U23–24 | 152–153 | Assessment REVIEW `B2-R12` | ✓ |
| B2-R13 | U25–26 | 164–165 | Assessment REVIEW `B2-R13` | ✓ |
| B2-R14 | U27–28 | 176–177 | Assessment REVIEW `B2-R14` | ✓ |
| B2-PT1 | U1–14 | 90–93 | Assessment PROGRESS `B2-PT1` | ✓ |
| B2-PT2 | U15–28 | 178–181 | Assessment PROGRESS `B2-PT2` | ✓ |
| B1-RT1 | U1–6 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT1` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT2 | U7–12 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT2` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT3 | U13–18 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT3` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT4 | U19–24 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT4` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT5 | U25–30 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT5` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT6 | U31–36 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT6` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B1-RT7 | U37–42 | trang đề photocopy cuối sách | Assessment REVISION `B1-RT7` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT1 | U1–4 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT1` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT2 | U5–8 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT2` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT3 | U9–12 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT3` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT4 | U13–16 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT4` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT5 | U17–20 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT5` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT6 | U21–24 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT6` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |
| B2-RT7 | U25–28 | trang đề photocopy cuối sách | Assessment REVISION `B2-RT7` (dạng bài: Q02, Q07, Q08, Q09, Q10) | ✓ |

## A.4 Phần tham khảo

| Nội dung | B1 | B2 | Vị trí trong module | Trạng thái |
|---|---|---|---|---|
| Động từ bất quy tắc | tr. 182–183 | tr. 182–183 | SC-10, liên kết G02/G03/G06 | ✓ |
| Dạng hiện tại bất quy tắc | tr. 182 | – | G01.1 | ✓ |
| Glossary từ vựng chủ đề | tr. 184–201 | tr. 186–197 | VocabEntry.definition_en | ✓ |
| Phrasal verbs database | tr. 202–205 | tr. 198–202 | SC-10 + mục 6.2 | ✓ |
| Prepositional phrases / Phrases & collocations | tr. 206–207 | tr. 203–207 | SC-10 + mục 6.2 | ✓ |
| Word patterns database | tr. 208–211 | tr. 208–209 | SC-10 + mục 6.2 | ✓ |
| Word formation database | tr. 212–214 | tr. 210–211 | SC-10 + mục 6.2 | ✓ |
| Động từ + to V/V-ing đổi nghĩa | – | tr. 184 | G22.4 | ✓ |
| Mẫu động từ tường thuật | – | tr. 185 | G20.5 | ✓ |
| Khác biệt Anh–Mỹ | – | tr. 212 | mục 6.3, G02.2, G04.7, G10.5, G16.3, G19.6 | ✓ |
| Answer Key | cuối sách | cuối sách | Question.answers (khi có quyền sử dụng) hoặc đối chiếu khi soạn câu tương đương | ✓ |

## A.5 Kiểm tra chéo theo chủ điểm

Mỗi unit ngữ pháp ở A.1, A.2 được gán ít nhất một chủ điểm; mỗi chủ điểm G01–G25 nhận ít nhất một unit. Tổng hợp: 28/28 unit ngữ pháp B1, 14/14 unit ngữ pháp B2, 14/14 unit từ vựng B1, 14/14 unit từ vựng B2, 28/28 review, 4/4 progress test, 14/14 revision test, 11/11 mục tham khảo đều có vị trí trong module.

# Phụ lục B. Danh mục dạng bài tập theo unit

Danh mục được trích tự động từ tiêu đề bài tập trong hai cuốn sách (OCR) và quy về mã dạng câu hỏi ở mục 7.1. Dùng làm checklist khi tạo bài luyện cho từng unit; số bài và thứ tự cụ thể phải đối chiếu lại với PDF khi nhập liệu, vì một số tiêu đề in màu nhạt có thể bị bỏ sót.

### B1

| Unit | Trang | Dạng bài tập có trong unit → mã dạng câu hỏi trên web (×n = số bài cùng dạng) |
|---|---|---|
| Unit 1 | 7–8 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn ×2; Q11 Tìm và sửa lỗi; Q16 Viết câu theo gợi ý/tranh |
| Unit 2 | 10–11 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn ×2; Q16 Viết câu theo gợi ý/tranh |
| Unit 3 | 12–15 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q09 Biến đổi từ (word formation) ×2; Q13 Ô chữ; Q16 Viết câu theo gợi ý/tranh |
| Review 1 | 16–17 | Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 4 | 19–20 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp; Q16 Viết câu theo gợi ý/tranh |
| Unit 5 | 22–23 | Q02 Trắc nghiệm 4 lựa chọn; Q03 Chọn câu đồng nghĩa (A/B); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q10 Tìm từ thừa; Q16 Viết câu theo gợi ý/tranh ×2 |
| Unit 6 | 25–27 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q13 Ô chữ |
| Review 2 | 28–29 | Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q12 Thay bằng cụm động từ |
| Unit 7 | 31–32 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn ×2; Q06 Điền từ trong tập giới hạn; Q16 Viết câu theo gợi ý/tranh |
| Unit 8 | 34–35 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q06 Điền từ trong tập giới hạn; Q07 Điền 1 từ vào đoạn văn; Q16 Viết câu theo gợi ý/tranh |
| Unit 9 | 37–39 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp ×2; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation) ×2; Q14 Nối |
| Review 3 | 40–41 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa |
| Unit 10 | 43–44 | Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh; Q17 Trả lời tự do |
| Unit 11 | 46–47 | Q01 Chọn 1 trong 2 (circle); Q06 Điền từ trong tập giới hạn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh; Q17 Trả lời tự do |
| Unit 12 | 49–50 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation) |
| Review 4 | 52–53 | Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 13 | 55–56 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá |
| Unit 14 | 58–59 | Q06 Điền từ trong tập giới hạn; Q10 Tìm từ thừa; Q11 Tìm và sửa lỗi |
| Unit 15 | 61–63 | Q01 Chọn 1 trong 2 (circle) ×2; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp ×2; Q07 Điền 1 từ vào đoạn văn |
| Review 5 | 64–65 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 16 | 67–68 | Q05 Điền từ trong hộp; Q10 Tìm từ thừa |
| Unit 17 | 70–71 | Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q10 Tìm từ thừa; Q16 Viết câu theo gợi ý/tranh |
| Unit 18 | 73–75 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp ×2; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q14 Nối |
| Review 6 | 76–76 | Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 19 | 79–80 | Q14 Nối; Q16 Viết câu theo gợi ý/tranh |
| Unit 20 | 82–83 | Q01 Chọn 1 trong 2 (circle); Q03 Chọn câu đồng nghĩa (A/B); Q14 Nối |
| Unit 21 | 85–87 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) ×3 |
| Review 7 | 88–88 | Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Progress Test 1 | 90–93 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn ×3; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 22 | 95–96 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh |
| Unit 23 | 98–99 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q14 Nối |
| Unit 24 | 101–103 | Q01 Chọn 1 trong 2 (circle) ×2; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn ×2; Q09 Biến đổi từ (word formation); Q13 Ô chữ |
| Review 8 | 104–105 | Q02 Trắc nghiệm 4 lựa chọn; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 25 | 107–108 | Q01 Chọn 1 trong 2 (circle); Q08 Viết lại câu với từ khoá |
| Unit 26 | 110–111 | Q05 Điền từ trong hộp ×2 |
| Unit 27 | 113–115 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation) ×2; Q14 Nối |
| Review 9 | 116–117 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 28 | 119–120 | Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh |
| Unit 29 | 122–123 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh |
| Unit 30 | 125–127 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) ×2 |
| Review 10 | 128–129 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 31 | 131–132 | Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q08 Viết lại câu với từ khoá |
| Unit 32 | 134–135 | Q02 Trắc nghiệm 4 lựa chọn ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh |
| Unit 33 | 137–139 | Q01 Chọn 1 trong 2 (circle) ×2; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q14 Nối |
| Review 11 | 140–141 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q14 Nối |
| Unit 34 | 143–144 | Q10 Tìm từ thừa ×2; Q14 Nối |
| Unit 35 | 146–147 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q16 Viết câu theo gợi ý/tranh |
| Unit 36 | 149–151 | Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q14 Nối |
| Review 12 | 152–152 | Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 37 | 155–156 | Q01 Chọn 1 trong 2 (circle) ×2; Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá |
| Unit 38 | 158–159 | Q01 Chọn 1 trong 2 (circle); Q07 Điền 1 từ vào đoạn văn; Q16 Viết câu theo gợi ý/tranh |
| Unit 39 | 161–163 | Q01 Chọn 1 trong 2 (circle); Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q12 Thay bằng cụm động từ; Q13 Ô chữ; Q14 Nối |
| Review 13 | 164–165 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation) |
| Unit 40 | 167–168 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá |
| Unit 41 | 170–171 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá; Q16 Viết câu theo gợi ý/tranh |
| Unit 42 | 173–175 | Q01 Chọn 1 trong 2 (circle); Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation) ×2; Q14 Nối ×3 |
| Review 14 | 176–177 | Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Progress Test 2 | 178–181 | Q02 Trắc nghiệm 4 lựa chọn ×2; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |

### B2

| Unit | Trang | Dạng bài tập có trong unit → mã dạng câu hỏi trên web (×n = số bài cùng dạng) |
|---|---|---|
| Unit 1 | 8–11 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa; Q11 Tìm và sửa lỗi; Q14 Nối |
| Unit 2 | 13–15 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn ×2; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa; Q12 Thay bằng cụm động từ |
| Review 1 | 16–17 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 3 | 20–23 | Q01 Chọn 1 trong 2 (circle) ×2; Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa; Q11 Tìm và sửa lỗi |
| Unit 4 | 24–27 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối; Q16 Viết câu theo gợi ý/tranh |
| Review 2 | 28–29 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối; Q16 Viết câu theo gợi ý/tranh |
| Unit 5 | 32–35 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q06 Điền từ trong tập giới hạn; Q07 Điền 1 từ vào đoạn văn ×2; Q08 Viết lại câu với từ khoá; Q17 Trả lời tự do |
| Unit 6 | 37–39 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn ×2; Q05 Điền từ trong hộp; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa; Q14 Nối |
| Review 3 | 40–41 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 7 | 44–47 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn ×2; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q06 Điền từ trong tập giới hạn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa; Q11 Tìm và sửa lỗi ×2; Q14 Nối |
| Unit 8 | 49–51 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q16 Viết câu theo gợi ý/tranh |
| Review 4 | 52–53 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa; Q15 Ghép từ theo nghĩa (bảng A/B) |
| Unit 9 | 56–59 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn ×2; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa; Q16 Viết câu theo gợi ý/tranh; Q17 Trả lời tự do; Q18 Đúng/Sai (Yes/No) |
| Unit 10 | 61–63 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn ×2; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa |
| Review 5 | 64–65 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 11 | 68–71 | Q01 Chọn 1 trong 2 (circle) ×2; Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q11 Tìm và sửa lỗi; Q14 Nối; Q16 Viết câu theo gợi ý/tranh |
| Unit 12 | 73–75 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q13 Ô chữ; Q14 Nối |
| Review 6 | 76–77 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 13 | 80–83 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn ×2; Q06 Điền từ trong tập giới hạn ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q15 Ghép từ theo nghĩa (bảng A/B) |
| Unit 14 | 85–87 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q12 Thay bằng cụm động từ; Q14 Nối |
| Review 7 | 88–89 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q12 Thay bằng cụm động từ |
| Progress Test 1 | 90–93 | Q02 Trắc nghiệm 4 lựa chọn ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa; Q14 Nối |
| Unit 15 | 96–99 | Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa; Q16 Viết câu theo gợi ý/tranh |
| Unit 16 | 101–103 | Q01 Chọn 1 trong 2 (circle); Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn ×2; Q09 Biến đổi từ (word formation) |
| Review 8 | 104–105 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 17 | 108–111 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá |
| Unit 18 | 113–115 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Review 9 | 116–117 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation) |
| Unit 19 | 120–123 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa ×2; Q14 Nối |
| Unit 20 | 125–127 | Q01 Chọn 1 trong 2 (circle) ×2; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q08 Viết lại câu với từ khoá |
| Review 10 | 128–129 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa |
| Unit 21 | 132–135 | Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa |
| Unit 22 | 137–139 | Q01 Chọn 1 trong 2 (circle); Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q08 Viết lại câu với từ khoá; Q13 Ô chữ; Q14 Nối |
| Review 11 | 140–141 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 23 | 144–147 | Q01 Chọn 1 trong 2 (circle) ×2; Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q11 Tìm và sửa lỗi |
| Unit 24 | 149–151 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa |
| Review 12 | 152–153 | Q02 Trắc nghiệm 4 lựa chọn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q12 Thay bằng cụm động từ |
| Unit 25 | 156–159 | Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá ×2; Q10 Tìm từ thừa; Q14 Nối |
| Unit 26 | 161–163 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q04 Điền dạng đúng của động từ/từ cho sẵn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q09 Biến đổi từ (word formation) |
| Review 13 | 164–165 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Unit 27 | 168–171 | Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q10 Tìm từ thừa |
| Unit 28 | 173–175 | Q01 Chọn 1 trong 2 (circle); Q02 Trắc nghiệm 4 lựa chọn; Q05 Điền từ trong hộp; Q07 Điền 1 từ vào đoạn văn ×2; Q09 Biến đổi từ (word formation); Q14 Nối |
| Review 14 | 176–177 | Q02 Trắc nghiệm 4 lựa chọn; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q14 Nối |
| Progress Test 2 | 178–181 | Q02 Trắc nghiệm 4 lựa chọn ×2; Q07 Điền 1 từ vào đoạn văn; Q08 Viết lại câu với từ khoá; Q09 Biến đổi từ (word formation); Q10 Tìm từ thừa; Q14 Nối |
