---
title: "Phân tích nghiệp vụ – Module Từ vựng (AIO English)"
subtitle: "Phiên bản 1.0 – khảo sát từ nguồn công khai của aioenglish.com"
date: "21/12/2026"
---

# 1. Thông tin tài liệu

| Mục | Nội dung |
|---|---|
| Hệ thống tham chiếu | AIO English – https://aioenglish.com (web, PWA, iOS, Android dùng chung tài khoản) |
| Module | Từ vựng: kho từ, bộ từ, danh sách từ của tôi, tạo bộ từ bằng AI, ôn tập lặp lại ngắt quãng, flashcard và widget, liên kết Từ điển |
| Phiên bản | 1.0 |
| Ngày khảo sát | 21/12/2026 |
| Mục đích | Mô tả mục tiêu, chức năng, luồng người dùng, quy tắc nghiệp vụ, dữ liệu và use case của module Từ vựng, làm tài liệu tham chiếu cho dự án Web học IELTS |

**Nguồn khảo sát:**

1. Trang giới thiệu aioenglish.com (số liệu kho, danh sách chế độ học, mô tả ôn tập giãn cách, FAQ).
2. Mô tả ứng dụng trên App Store (bản 1.2.5) và Google Play (cập nhật 20/12/2026).
3. Điều khoản sử dụng, Chính sách quyền riêng tư, trang Pháp lý (cập nhật 19/12/2026).
4. Kết quả khảo sát trực tiếp module Video ngày 19/12/2026 (`ba-video/BA_Module_Video_Luyen_Tap.md`), phần thẻ tra nhanh và lưu từ.

**Giới hạn khảo sát:** Trang `/tu-vung` và các màn hình học từ nằm sau đăng nhập, và lần này chưa dùng thử trực tiếp được trong ứng dụng. Vì vậy bố cục màn hình chi tiết, thuật toán ôn tập và các con số giới hạn trong app được ghi là suy diễn hoặc cần khảo sát thêm (mục 11).

**Quy ước nhãn:**

- **[XN]** Đã xác nhận trong tài liệu chính thức của sản phẩm (trang chủ, App Store, Google Play, chính sách) hoặc quan sát trực tiếp.
- **[SD]** Suy diễn từ mô tả và từ hành vi các module khác, chưa kiểm chứng trong app.
- **[CKS]** Cần khảo sát trực tiếp khi đăng nhập.

# 2. Tổng quan module

## 2.1 Mục tiêu nghiệp vụ

Giúp người học Việt Nam **nạp từ mới theo bộ từ rồi giữ được từ lâu dài** bằng ôn tập lặp lại ngắt quãng (spaced repetition). Từ vựng không học tách rời: từ đến từ khoá học (Gõ câu), từ video, từ từ điển, từ danh sách người học tự tạo hoặc do AI gợi ý, và tất cả được dồn về một **kho từ vựng cá nhân** có lịch ôn chung. Thông điệp sản phẩm trên trang chủ dựa vào đường cong quên Ebbinghaus: "gõ rồi ôn giãn cách" nhớ lâu hơn đọc lướt hoặc chỉ gõ lại. [XN]

## 2.2 Số liệu tại thời điểm khảo sát [XN]

| Chỉ số | Giá trị |
|---|---|
| Từ vựng có sẵn trong kho | 10.929 |
| Câu mẫu (Gõ câu) | 43.704 (mỗi câu gồm từ mới, cụm từ và câu hoàn chỉnh) |
| Bài ngữ pháp | 230 |
| Video | 764 theo trang chủ (thư viện thực tế 853 ngày 19/12) |
| Nguồn từ điển | Một phần từ Wiktionary (CC BY-SA 4.0); chú giải tiếng Việt và cách sắp xếp do AIO English biên soạn |

## 2.3 Vị trí trong sản phẩm [XN]

Trang chủ liệt kê 8 chế độ học: 01 Gõ câu, 02 Video, **03 Từ vựng (nạp từ vựng)**, 04 Ngữ pháp, 05 Đọc & dịch, **06 Từ điển**, 07 Phát âm, 08 Lộ trình. Từ vựng và Từ điển là hai chế độ riêng nhưng dùng chung kho từ của người học.

## 2.4 Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Kho từ hệ thống, học theo bộ từ | Nội dung khoá Gõ câu (chỉ phần đẩy từ vào kho) |
| Danh sách từ của tôi: tạo, nhập file, thêm, xoá (có hoàn tác) | Từ điển đầy đủ (chỉ phần tra nhanh và lưu từ) |
| Tạo bộ từ bằng AI theo chủ đề, đoạn văn hoặc ảnh | Thanh toán (dịch vụ miễn phí, không quảng cáo) |
| Lưu từ, lưu cụm từ từ câu đang học, video, từ điển | Phát âm IPA chuyên sâu (module Phát âm) |
| Ôn tập lặp lại ngắt quãng, độ thuộc từ | |
| Flashcard, widget màn hình chính Known / Not yet | |
| Nhắc học, XP, chuỗi ngày, Bảng tin | |

## 2.5 Liên kết với module khác

- **Gõ câu / khoá học:** hoàn thành một khoá thì từ trong bài **tự vào kho từ vựng và được hẹn ôn theo lịch giãn dần**. [XN]
- **Video:** chạm vào từ trong phụ đề mở thẻ tra nhanh (IPA, loại từ, nghĩa, phát âm) với nút lưu từ ★ và nút mở từ điển. [XN, quan sát trực tiếp 19/12]
- **Từ điển:** tra từ, đưa dạng biến đổi về dạng gốc ("kids" → "kid"), lưu từ để ôn. [XN]
- **Câu đang học:** lưu được cả **cụm từ** từ câu đang học (bản 1.2.5). [XN]
- **XP, chuỗi ngày, Bảng tin, nhắc học:** dùng chung toàn hệ thống. [XN]

# 3. Tác nhân

| Tác nhân | Mô tả |
|---|---|
| Khách | Dùng được không cần đăng nhập, dữ liệu gắn với mã thiết bị ngẫu nhiên; khi đăng nhập lần đầu trên thiết bị đó dữ liệu được gộp vào tài khoản; tự xoá sau 180 ngày không hoạt động. [XN theo Điều khoản] App Store ghi "cần đăng nhập để lưu tiến độ", và module Video thực tế chuyển khách về trang đăng nhập, nên phạm vi khách trong module Từ vựng cần kiểm tra. [CKS] |
| Học viên | Đã đăng nhập (Google, Apple, email). Học bộ từ, tạo danh sách, ôn tập, dùng widget. [XN] |
| Quản trị nội dung | Biên soạn kho 10.929 từ, bộ từ theo khoá, chú giải tiếng Việt. [SD] |
| AI (DeepSeek, mô hình deepseek-flash) | Gợi ý từ theo chủ đề, đoạn văn, ảnh; dịch nhanh; gợi ý từ. Chỉ gửi nội dung sau khi người dùng đồng ý. [XN] |
| Thiết bị di động | Widget màn hình chính (iOS 17+), thông báo nhắc học đặt lịch cục bộ. [XN] |

# 4. Chức năng

## 4.1 Kho từ hệ thống và bộ từ [XN]

- Kho có sẵn 10.929 từ, được tổ chức thành **bộ từ (word set)**. Người học "học các bộ từ, rồi ôn theo lịch lặp lại ngắt quãng".
- Mỗi từ có tối thiểu: từ, phiên âm IPA, phát âm (mặc định giọng Anh-Anh, đổi sang Anh-Mỹ trong Cài đặt), loại từ, nghĩa tiếng Việt. [XN theo thẻ tra nhanh và từ điển]
- Cách chia bộ (theo chủ đề, theo trình độ CEFR, theo khoá Gõ câu) và số từ mỗi bộ chưa công bố. [CKS]

## 4.2 Học (nạp) bộ từ

- Có các **bước gõ từ** với nút **Check** để kiểm tra (bản 1.2.4). [XN]
- Suy diễn từ cách làm ở Gõ câu và Dictation: gõ lại từ theo nghĩa hoặc theo âm, sai đâu sửa đó, có nút nghe phát âm và hiện đáp án. [SD]
- Thứ tự và số bước trong một lượt học (giới thiệu thẻ → nhận diện → gõ lại…) cần khảo sát. [CKS]

## 4.3 Danh sách từ của tôi [XN]

| Chức năng | Mô tả |
|---|---|
| Tạo danh sách | Người học tự đặt tên và thêm từ. |
| Nhập từ file | Nhập danh sách từ từ tệp (định dạng tệp, cột bắt buộc, giới hạn số dòng: [CKS]). |
| Lưu từ từ nơi khác | Nút ★ trên thẻ tra nhanh (Video), nút lưu trong Từ điển, lưu cụm từ từ câu đang học. |
| Xoá từ | Có nút **Hoàn tác (Undo)** ngay sau khi xoá. |
| Quyền sở hữu | Danh sách từ là **nội dung người dùng**: người học giữ quyền sở hữu, cấp giấy phép không độc quyền để hệ thống xử lý (kể cả bằng AI để chấm và gợi ý). |

## 4.4 Tạo bộ từ bằng AI ("Create vocabulary") [XN]

| Bước | Mô tả |
|---|---|
| 1. Chọn nguồn | **Chủ đề** (ví dụ "Environment"), **đoạn văn** người học dán vào, hoặc **ảnh**. |
| 2. Đồng ý AI | Lần đầu dùng tính năng AI phải đồng ý gửi nội dung cho nhà cung cấp AI; rút lại được trong Cài đặt → Quyền riêng tư. |
| 3. Xử lý ảnh | Ảnh được **thu nhỏ và vẽ lại trên máy** trước khi gửi, **không được lưu** trên máy chủ. |
| 4. Xem lại | AI trả về danh sách từ gợi ý; người học **xem lại và chọn từ** trước khi lưu. |
| 5. Lưu | Chỉ những từ người học chọn mới vào danh sách của họ. |

Không gửi tên, email hay mã tài khoản cho AI; bộ đếm lượt dùng AI (không chứa nội dung) giữ 40 ngày. Hạn mức lượt tạo mỗi ngày chưa công bố. [CKS; module Video dùng hạn mức 3 lượt/ngày, mở lại lúc 00:00]

## 4.5 Ôn tập lặp lại ngắt quãng [XN về nguyên tắc, SD về thuật toán]

- Mỗi từ trong kho cá nhân có **lịch ôn tập** và **độ thuộc từ** lưu trên máy chủ. [XN]
- Khoảng cách ôn **giãn dần** sau mỗi lần nhớ đúng. [XN]
- Mỗi lượt ôn được ghi **nhật ký chi tiết**, giữ 90 ngày; độ thuộc và số liệu tổng hợp giữ vĩnh viễn. [XN]
- Thời gian luyện tập được ghi theo **số giây**. [XN]
- Thuật toán cụ thể (SM-2, Leitner hay FSRS), số mức độ thuộc, khoảng cách từng mức, giới hạn số thẻ mỗi ngày: chưa công bố. [CKS]

## 4.6 Flashcard và widget màn hình chính [XN]

- Widget iOS (iOS 17 trở lên) hiện thẻ từ vựng; người học đánh dấu **Not yet** (chưa thuộc) hoặc **Known** (đã thuộc) ngay trên màn hình chính, không cần mở app (bản 1.2.5).
- Widget duyệt **mọi thẻ của mọi danh sách**, kể cả khi lâu không mở app.
- Mặt thẻ hiển thị gì, và đánh dấu trên widget có cập nhật lịch ôn hay không: [SD: có cập nhật, vì widget được quảng bá là một cách ôn; CKS].
- Trên web, flashcard là một dạng ôn trong module. [SD]

## 4.7 Từ điển (phần liên quan) [XN]

- Định nghĩa, phiên âm, phát âm Anh-Anh và Anh-Mỹ, **collocations, từ đồng nghĩa, họ từ (word family)**.
- Nhập dạng biến đổi tự chuyển về dạng gốc (lemmatization).
- Lưu từ để ôn: từ được đưa vào kho cá nhân.

## 4.8 Nhắc học và thông báo [XN]

- Người học chọn giờ nhắc mỗi ngày; **không nhắc vào ngày đã học**. Giờ nhắc chỉ lưu trên thiết bị.
- Thông báo nhắc học và "Quote of the day"; chạm vào thông báo mở đúng bài.

## 4.9 Động lực học [XN]

- **XP** do máy chủ tính theo **kết quả học**, không theo thời gian mở app; có danh sách mục đã thưởng để **không thưởng hai lần** cho cùng một mục.
- Chuỗi ngày (điểm danh), bảng xếp hạng XP tuần/tháng, bạn bè.
- Bảng tin đăng khi hoàn thành một bài lần đầu hoặc đạt chuỗi 7, 30, 100, 365 ngày; người xem chỉ thấy tên tính năng, không thấy tên bài.

# 5. Luồng người dùng

## 5.1 Luồng tổng quát: từ đi vào kho và được ôn

```mermaid
flowchart TD
    subgraph Nguon[Nguồn từ]
        A1[Hoàn thành khoá Gõ câu]
        A2[★ Lưu từ trong phụ đề Video]
        A3[Lưu từ trong Từ điển]
        A4[Lưu cụm từ từ câu đang học]
        A5[Tự tạo danh sách / nhập file]
        A6[Create vocabulary bằng AI]
        A7[Học bộ từ có sẵn]
    end
    A1 & A2 & A3 & A4 & A5 & A7 --> K[Kho từ vựng cá nhân]
    A6 --> R[Xem lại và chọn từ] --> K
    K --> S[Hẹn lịch ôn đầu tiên]
    S --> D{Đến hạn ôn?}
    D -- Chưa --> W[Chờ / nhắc học theo giờ đã đặt]
    W --> D
    D -- Rồi --> O[Phiên ôn tập: flashcard, gõ từ, Check]
    O --> E{Nhớ đúng?}
    E -- Đúng / Known --> U[Tăng độ thuộc, giãn khoảng cách]
    E -- Sai / Not yet --> V[Giảm độ thuộc, ôn lại sớm]
    U & V --> L[Ghi nhật ký lượt ôn, XP, thời gian học]
    L --> D
    K -.-> G[Widget màn hình chính: Known / Not yet] -.-> E
```

## 5.2 Luồng tạo bộ từ bằng AI

```mermaid
flowchart TD
    S[Bấm Create vocabulary] --> C{Đã đồng ý dùng AI?}
    C -- Chưa --> P[Hộp thoại đồng ý gửi nội dung cho AI]
    P -- Từ chối --> X[Dừng, không gửi gì]
    P -- Đồng ý --> I
    C -- Rồi --> I[Chọn nguồn: chủ đề / đoạn văn / ảnh]
    I --> IMG{Là ảnh?}
    IMG -- Có --> Z[Thu nhỏ và vẽ lại ảnh trên máy] --> AI
    IMG -- Không --> AI[Gửi cho AI]
    AI --> RS[Danh sách từ gợi ý]
    RS --> RV[Người học bỏ chọn / giữ từ]
    RV --> SV[Lưu vào danh sách] --> K[Kho từ + lịch ôn]
```

## 5.3 Luồng lưu và xoá từ

1. Học viên bấm ★ (Video), Lưu (Từ điển) hoặc lưu cụm từ trong câu đang học.
2. Hệ thống đưa từ về dạng gốc nếu cần, kiểm tra trùng trong kho cá nhân. [SD]
3. Từ vào kho, hẹn lịch ôn đầu tiên.
4. Khi xoá từ, hệ thống hiện thông báo kèm nút **Hoàn tác**; bấm Hoàn tác thì từ trở lại cùng lịch ôn cũ. [XN về Undo; giữ lịch cũ: SD]

# 6. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nhãn |
|---|---|---|
| BR-01 | Từ trong một khoá Gõ câu **tự vào kho từ vựng** khi người học hoàn thành khoá đó và được hẹn ôn giãn dần. | XN |
| BR-02 | Mọi từ trong kho cá nhân có lịch ôn tập và độ thuộc riêng theo người học; ôn theo nguyên tắc lặp lại ngắt quãng, khoảng cách giãn dần. | XN |
| BR-03 | Nhật ký chi tiết từng lượt ôn giữ **90 ngày**; độ thuộc và số liệu tổng hợp giữ tới khi xoá tài khoản. | XN |
| BR-04 | Danh sách từ, lịch ôn, thời gian luyện tập (tính bằng giây) được lưu tới khi xoá tài khoản. | XN |
| BR-05 | Danh sách từ là nội dung người dùng: người học giữ quyền sở hữu; hệ thống được xử lý (kể cả bằng AI) để chấm và gợi ý; giấy phép chấm dứt khi xoá nội dung hoặc tài khoản. | XN |
| BR-06 | Create vocabulary: chỉ gửi chủ đề, đoạn văn hoặc ảnh cho AI **sau khi người dùng đồng ý**; đồng ý gắn với tài khoản và rút lại được. | XN |
| BR-07 | Ảnh dùng để tạo bộ từ được thu nhỏ, vẽ lại trên máy trước khi gửi và **không được lưu**. Không gửi tên, email, mã tài khoản cho AI. | XN |
| BR-08 | Từ AI gợi ý **phải được người học xem lại** trước khi lưu; chỉ từ được chọn mới vào kho. | XN |
| BR-09 | Kết quả AI có thể sai; điểm và nhận xét chỉ là ước lượng (cần hiển thị lưu ý). | XN |
| BR-10 | Xoá từ có **Hoàn tác** ngay sau thao tác. | XN |
| BR-11 | Từ điển chuyển dạng biến đổi về dạng gốc trước khi tra và lưu. | XN |
| BR-12 | Phát âm mặc định Anh-Anh, đổi sang Anh-Mỹ trong Cài đặt; áp dụng cho từ điển và thẻ từ. | XN |
| BR-13 | Widget hiện thẻ của mọi danh sách; người học đánh dấu Known / Not yet trên màn hình chính. | XN |
| BR-14 | XP tính theo kết quả học, mỗi mục chỉ thưởng **một lần**; không tính theo thời gian mở app. | XN |
| BR-15 | Nhắc học theo giờ người học chọn, không nhắc vào ngày đã học. | XN |
| BR-16 | Tiến độ lưu trên máy chủ; khi mất mạng, thao tác ghi tiến độ vào hàng đợi trên thiết bị (localStorage/IndexedDB) và đồng bộ lại. | XN |
| BR-17 | Cấm bot, script, trình cào thu thập bài học và từ điển; hệ thống giới hạn tần suất chống lạm dụng. | XN |
| BR-18 | Dữ liệu từ điển dùng một phần Wiktionary theo CC BY-SA 4.0, phải ghi nguồn. | XN |
| BR-19 | Không trùng từ trong cùng một danh sách; lưu một từ đã có thì không tạo bản mới. | SD |
| BR-20 | Đánh dấu Not yet hoặc trả lời sai đưa từ về mức thuộc thấp và ôn lại sớm; Known hoặc đúng tăng mức và giãn khoảng cách. | SD |

# 7. Đối tượng dữ liệu

## 7.1 Danh sách thực thể

| Thực thể | Thuộc tính chính | Nguồn |
|---|---|---|
| **Mục từ (Word)** | word_id, headword, dạng gốc (lemma), IPA UK/US, audio UK/US, loại từ, nghĩa VI, định nghĩa EN, ví dụ, collocations, đồng nghĩa, họ từ, CEFR, nguồn (Wiktionary / biên soạn) | XN (trường), SD (CEFR) |
| **Bộ từ hệ thống (WordSet)** | set_id, tên, chủ đề / khoá liên kết, trình độ, số từ, thứ tự | SD |
| **WordSet_Word** | set_id, word_id, thứ tự | SD |
| **Danh sách của tôi (UserList)** | list_id, user_id, tên, nguồn tạo (thủ công / file / AI / hệ thống), ngày tạo | XN |
| **Mục trong kho cá nhân (UserWord)** | user_id, word_id hoặc cụm từ tự do, list_id, nguồn lưu (khoá, video, từ điển, câu, AI), câu ngữ cảnh, ngày lưu, trạng thái xoá (để Hoàn tác) | XN (nguồn), SD (trường) |
| **Lịch ôn (ReviewSchedule)** | user_id, user_word_id, độ thuộc, khoảng cách hiện tại, ngày đến hạn, số lần đúng/sai liên tiếp | XN (lịch, độ thuộc), SD (trường) |
| **Lượt ôn (ReviewLog)** | log_id, user_id, user_word_id, thời điểm, dạng bài (flashcard / gõ / widget), kết quả, thời gian làm (giây). Giữ 90 ngày | XN |
| **Yêu cầu AI tạo bộ từ (AIVocabRequest)** | user_id, loại nguồn (chủ đề / đoạn văn / ảnh), trạng thái, số từ gợi ý, số từ được lưu. Không lưu ảnh; bộ đếm lượt AI giữ 40 ngày | XN (một phần), SD |
| **Đồng ý AI (AIConsent)** | user_id, trạng thái, thời điểm đồng ý / rút lại | XN |
| **Hoạt động theo ngày (DailyActivity)** | user_id, ngày, số giây học, số từ ôn. Giữ 400 ngày | XN |
| **XP_Award** | user_id, mục đã thưởng, XP, thời điểm (chống thưởng trùng) | XN |
| **Cài đặt học** | giọng UK/US, giờ nhắc (trên thiết bị), cỡ chữ, giao diện | XN |

## 7.2 Sơ đồ quan hệ

```mermaid
erDiagram
    USER ||--o{ USER_LIST : "tạo"
    USER ||--o{ USER_WORD : "sở hữu"
    USER_LIST ||--o{ USER_WORD : "chứa"
    WORD ||--o{ USER_WORD : "được lưu thành"
    WORD_SET ||--o{ WORD_SET_WORD : "gồm"
    WORD ||--o{ WORD_SET_WORD : "thuộc"
    USER_WORD ||--|| REVIEW_SCHEDULE : "có lịch"
    USER_WORD ||--o{ REVIEW_LOG : "có lượt ôn"
    USER ||--o{ AI_VOCAB_REQUEST : "gửi"
    USER ||--o| AI_CONSENT : "đồng ý"
    USER ||--o{ DAILY_ACTIVITY : "ghi nhận"
```

## 7.3 Vòng đời một từ trong kho cá nhân [SD]

```mermaid
stateDiagram-v2
    [*] --> Moi: Lưu / nhập / khoá hoàn thành
    Moi --> DangHoc: Học lần đầu
    DangHoc --> DangOn: Nhớ đúng
    DangOn --> DangOn: Đúng, giãn khoảng cách
    DangOn --> DangHoc: Sai / Not yet
    DangOn --> DaThuoc: Đạt mức cao nhất / Known nhiều lần
    DaThuoc --> DangHoc: Quên khi ôn định kỳ
    Moi --> DaXoa: Xoá
    DangHoc --> DaXoa: Xoá
    DangOn --> DaXoa: Xoá
    DaThuoc --> DaXoa: Xoá
    DaXoa --> DangOn: Hoàn tác
    DaXoa --> [*]
```

# 8. Use case

## 8.1 Danh sách use case

| Mã | Tên | Tác nhân |
|---|---|---|
| UC-01 | Xem kho từ và danh sách bộ từ | Học viên |
| UC-02 | Học (nạp) một bộ từ | Học viên |
| UC-03 | Ôn tập từ đến hạn | Học viên |
| UC-04 | Tạo danh sách từ của tôi | Học viên |
| UC-05 | Nhập danh sách từ từ file | Học viên |
| UC-06 | Tạo bộ từ bằng AI | Học viên, AI |
| UC-07 | Lưu từ / cụm từ từ Video, Từ điển, câu đang học | Học viên |
| UC-08 | Xoá từ và hoàn tác | Học viên |
| UC-09 | Ôn bằng widget Known / Not yet | Học viên, thiết bị |
| UC-10 | Đặt giờ nhắc học | Học viên |
| UC-11 | Tự động đưa từ của khoá vào kho khi hoàn thành khoá | Hệ thống |
| UC-12 | Đổi giọng phát âm UK / US | Học viên |
| UC-13 | Đồng ý / rút đồng ý dùng AI | Học viên |
| UC-14 | Quản lý kho từ hệ thống và bộ từ | Quản trị nội dung |

## 8.2 Đặc tả use case chính

### UC-03 Ôn tập từ đến hạn

| Mục | Nội dung |
|---|---|
| Tiền điều kiện | Học viên đã đăng nhập; kho cá nhân có ít nhất một từ đến hạn. |
| Luồng chính | 1. Học viên mở Từ vựng (hoặc chạm thông báo nhắc học). 2. Hệ thống hiện số từ đến hạn và nút bắt đầu ôn. 3. Mỗi thẻ: hiện từ hoặc nghĩa, phát âm; học viên trả lời (lật thẻ / gõ từ rồi bấm Check). 4. Hệ thống chấm, hiện đáp án đúng. 5. Cập nhật độ thuộc và ngày đến hạn kế tiếp. 6. Hết thẻ: tổng kết số từ, XP, thời gian. |
| Luồng thay thế | 3a. Học viên ôn trên widget, chọn Known / Not yet. 4a. Mất mạng: kết quả vào hàng đợi trên thiết bị, đồng bộ khi có mạng. |
| Hậu điều kiện | ReviewLog mới, ReviewSchedule cập nhật, XP cộng theo kết quả (không trùng). |
| Nhãn | XN (nguyên tắc), SD (thứ tự bước), CKS (giới hạn thẻ/ngày) |

### UC-06 Tạo bộ từ bằng AI

| Mục | Nội dung |
|---|---|
| Tiền điều kiện | Học viên đã đăng nhập; đã đồng ý dùng AI (nếu chưa, hệ thống hỏi trước). |
| Luồng chính | 1. Bấm Create vocabulary. 2. Chọn chủ đề, dán đoạn văn hoặc chọn ảnh. 3. Nếu là ảnh, ứng dụng thu nhỏ, vẽ lại trên máy. 4. Gửi cho AI. 5. Hiện danh sách từ gợi ý kèm nghĩa. 6. Học viên giữ / bỏ từng từ. 7. Lưu vào danh sách mới hoặc có sẵn; từ được hẹn ôn. |
| Ngoại lệ | Từ chối đồng ý: dừng, không gửi gì. AI lỗi hoặc hết lượt: báo lỗi, giữ nguyên dữ liệu đã nhập. Nội dung bị bộ lọc từ ngữ chặn: không lưu. |
| Hậu điều kiện | UserList / UserWord mới; ảnh không lưu; bộ đếm lượt AI tăng. |
| Nhãn | XN (bước 1–7, đồng ý, xử lý ảnh), SD (ngoại lệ) |

### UC-05 Nhập danh sách từ từ file

| Mục | Nội dung |
|---|---|
| Luồng chính | 1. Chọn Nhập từ file. 2. Chọn tệp. 3. Hệ thống đọc, khớp từng dòng với kho từ (dạng gốc). 4. Hiện xem trước: từ khớp, từ không tìm thấy, từ trùng. 5. Học viên xác nhận. 6. Lưu và hẹn ôn. |
| Nhãn | XN (có nhập file), SD (bước 3–5), CKS (định dạng tệp, giới hạn dòng) |

### UC-07 Lưu từ / cụm từ

| Mục | Nội dung |
|---|---|
| Luồng chính | 1. Học viên chạm từ trong phụ đề video / câu đang học, hoặc tra trong Từ điển. 2. Thẻ tra nhanh: từ, nút nghe, IPA, loại từ, nghĩa chính, nghĩa mở rộng. 3. Bấm ★ / Lưu. 4. Từ vào kho cá nhân kèm nguồn và câu ngữ cảnh. |
| Luồng thay thế | Chọn một cụm nhiều từ trong câu để lưu cụm từ. |
| Nhãn | XN (bước 1–3 quan sát ở Video; lưu cụm từ theo bản 1.2.5), SD (lưu câu ngữ cảnh) |

# 9. Yêu cầu phi chức năng

| Mã | Yêu cầu | Nhãn |
|---|---|---|
| NFR-01 | Đồng bộ đa nền tảng (web, PWA, iOS, Android) qua một tài khoản; kho và lịch ôn lưu trên máy chủ. | XN |
| NFR-02 | Chịu được mất mạng: hàng đợi ghi tiến độ cục bộ, đồng bộ lại. | XN |
| NFR-03 | Quyền riêng tư AI: hỏi đồng ý trước, gửi tối thiểu nội dung, không gửi định danh, không lưu ảnh. | XN |
| NFR-04 | Thời hạn lưu: nhật ký ôn 90 ngày, hoạt động theo ngày 400 ngày, bộ đếm AI 40 ngày, kho và lịch ôn tới khi xoá tài khoản. | XN |
| NFR-05 | Dữ liệu tài khoản và tiến độ lưu tại Việt Nam. | XN |
| NFR-06 | Giới hạn tần suất chống cào dữ liệu từ điển và bài học. | XN |
| NFR-07 | Widget iOS 17+, ứng dụng iOS 16+, hỗ trợ iPad, chế độ sáng/tối. | XN |
| NFR-08 | Ghi nguồn Wiktionary theo giấy phép CC BY-SA 4.0. | XN |

# 10. Điểm nổi bật để tham khảo cho dự án Web học IELTS

1. **Một kho từ cá nhân, nhiều cửa vào.** Mọi nơi gặp từ (bài học, video, từ điển, câu ví dụ, AI) đều có nút lưu về cùng một kho với cùng một lịch ôn. Dự án nên giữ nguyên nguyên tắc này: từ lưu từ module Ngữ pháp & Từ vựng Destination B1–B2 (gắn nhãn `V*-xx`) và từ module Video dùng chung kho.
2. **Tự động đưa từ vào kho khi xong bài.** Người học không phải tự lưu từ của bài đã học. Áp dụng: hoàn thành một unit từ vựng Destination thì 30 từ chủ đề tự vào hàng ôn.
3. **AI tạo bộ từ có bước xem lại.** Cho phép người học IELTS tạo bộ từ từ một bài Reading, một đề Writing Task 2 hoặc một chủ đề Speaking, nhưng luôn có bước chọn lọc trước khi lưu và hỏi đồng ý gửi AI.
4. **Ôn ngoài app.** Widget Known / Not yet và nhắc học thông minh (không nhắc ngày đã học) giữ thói quen ôn mà không cần mở app. Bản web tương đương: thông báo đẩy PWA và email tóm tắt từ đến hạn.
5. **Từ điển có collocation, đồng nghĩa, họ từ.** Đây đúng là những gì IELTS Writing/Speaking cần (lexical resource); nên hiện ngay trong thẻ từ, không chỉ trong trang từ điển.
6. **XP theo kết quả, không thưởng trùng.** Tránh người học "cày" ôn lại cùng một từ để lấy XP.
7. **Quy định thời hạn lưu dữ liệu rõ ràng** (nhật ký 90 ngày, tổng hợp giữ mãi) giúp kiểm soát dung lượng bảng ReviewLog.

**Điểm dự án có thể làm tốt hơn:**

- Gắn **band IELTS / Academic Word List** cho từng từ và bộ từ theo chủ đề thi (Environment, Education, Technology…), điều AIO English chưa công bố.
- Công bố rõ thuật toán ôn tập cho người học (ví dụ Leitner 5 hộp 1–2–4–8–16 ngày đã đề xuất trong tài liệu Destination, mục 8.3) và cho đặt giới hạn thẻ mới/ôn mỗi ngày.
- Thêm dạng ôn **dùng từ trong câu** (viết câu có từ, AI chấm) để chuyển từ "nhận biết" sang "sử dụng" cho Writing/Speaking.

# 11. Câu hỏi mở và hạng mục cần khảo sát khi đăng nhập

| # | Câu hỏi |
|---|---|
| Q-01 | Bố cục trang `/tu-vung`: tab, thẻ "đến hạn hôm nay", danh sách bộ từ, thống kê. |
| Q-02 | Bộ từ hệ thống chia theo tiêu chí nào (chủ đề, CEFR, khoá Gõ câu)? Mỗi bộ bao nhiêu từ? |
| Q-03 | Các bước trong một lượt học bộ từ mới và các dạng bài ôn (flashcard, chọn nghĩa, gõ từ, nghe chép). |
| Q-04 | Thuật toán lặp lại ngắt quãng, số mức độ thuộc, khoảng cách, giới hạn thẻ mỗi ngày. |
| Q-05 | Định dạng tệp nhập (CSV, TXT, Excel?), cột bắt buộc, xử lý từ không có trong kho. |
| Q-06 | Hạn mức Create vocabulary mỗi ngày, số từ tối đa mỗi lần, độ dài đoạn văn tối đa. |
| Q-07 | Đánh dấu Known / Not yet trên widget có cập nhật lịch ôn không? Bản web có flashcard tương đương không? |
| Q-08 | XP cụ thể cho học từ mới, ôn từ; có giới hạn XP ôn từ mỗi ngày không. |
| Q-09 | Khách (chưa đăng nhập) dùng được module Từ vựng tới mức nào. |
| Q-10 | Có xuất (export) danh sách từ ra file không. |

**Cách khảo sát bổ sung:** dùng thử trực tiếp bằng tài khoản đã đăng nhập (như đã làm với module Video), qua trình duyệt Chrome có tiện ích Claude được kết nối.

# Phụ lục: Nguồn

- Trang chủ: https://aioenglish.com
- Điều khoản: https://aioenglish.com/phap-ly/dieu-khoan
- Quyền riêng tư: https://aioenglish.com/phap-ly/quyen-rieng-tu
- Pháp lý: https://aioenglish.com/phap-ly
- App Store: https://apps.apple.com/vn/app/aio-english-h%E1%BB%8Dc-ti%E1%BA%BFng-anh/id6816476445
- Google Play: https://play.google.com/store/apps/details?id=com.aioenglish.app
- Tài liệu liên quan trong dự án: `ba-video/BA_Module_Video_Luyen_Tap.md`, `ngu-phap-destination/BA_Module_Ngu_Phap_Destination_B1_B2.md`
