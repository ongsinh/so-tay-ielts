// Danh mục kênh, chủ đề, video của thư viện chung.
export const channels = [
  { slug: "ted", name: "TED", url: "https://www.youtube.com/@TED", color: "peach" },
  { slug: "ted-ed", name: "TED-Ed", url: "https://www.youtube.com/@TEDEd", color: "lavender" },
  { slug: "nasa", name: "NASA", url: "https://www.youtube.com/@NASA", color: "sky" },
  { slug: "nasa-space-place", name: "NASA Space Place", url: "https://www.youtube.com/@NASASpacePlace", color: "teal" },
  { slug: "bbc-learning-english", name: "BBC Learning English", url: "https://www.youtube.com/@bbclearningenglish", color: "pink" },
  { slug: "british-council", name: "British Council | LearnEnglish Teens", url: "https://www.youtube.com/@BritishCouncilLearnEnglishTeens", color: "mint" },
];
export const topics = [
  ["Kiến thức", ["hoc-thuat|Học thuật", "khoa-hoc|Khoa học", "cong-nghe|Công nghệ", "lich-su|Lịch sử", "thien-nhien|Thiên nhiên & Môi trường", "dong-vat|Động vật", "hoc-ngon-ngu|Học ngôn ngữ"]],
  ["Đời sống", ["doi-song|Đời sống thường ngày", "giao-tiep|Giao tiếp hằng ngày", "am-thuc|Ẩm thực & Nấu ăn", "suc-khoe|Sức khoẻ & Y tế", "thoi-trang|Thời trang & Làm đẹp", "mua-sam|Mua sắm & Tiêu dùng", "tam-ly|Tâm lý & Quan hệ", "gia-dinh|Gia đình & Nuôi dạy con"]],
  ["Công việc & Phát triển", ["kinh-doanh|Kinh doanh & Tài chính", "cong-viec|Công việc & Nghề nghiệp", "phat-trien|Phát triển bản thân", "dien-thuyet|Diễn thuyết & Truyền cảm hứng", "phong-van|Phỏng vấn & Talkshow"]],
  ["Giải trí & Văn hoá", ["dien-anh|Giải trí & Điện ảnh", "am-nhac|Âm nhạc", "the-thao|Thể thao", "game|Trò chơi & Game", "vlog|Vlog & Đời thường", "thieu-nhi|Thiếu nhi & Hoạt hình", "nghe-thuat|Nghệ thuật & Thiết kế", "van-hoa|Văn hoá & Lễ hội", "du-lich|Du lịch & Khám phá", "tin-tuc|Tin tức & Thời sự"]],
];
// id YouTube | tiêu đề EN | tiêu đề VI | kênh | CEFR | chủ đề | nổi bật | thời lượng (giây)
export const videos = `
SN5-DnOHQmE|What Is the Greenhouse Effect?|Hiệu ứng nhà kính là gì?|nasa-space-place|A2|khoa-hoc,thien-nhien,thieu-nhi|1|150
EJXTZ5jpSmk|What Is a Black Hole?|Hố đen là gì?|nasa|B1|khoa-hoc,hoc-thuat|1|94
TUinL0C_zgE|Is Climate Change the Same as Global Warming?|Biến đổi khí hậu có giống nóng lên toàn cầu?|nasa|B1|khoa-hoc,thien-nhien|0|77
JnfBXjWm7hc|Try Something New for 30 Days|Thử điều mới trong 30 ngày|ted|A2|phat-trien,dien-thuyet,doi-song|1|208
Y6bbMQXQ180|Secrets of Success in 8 Words, 3 Minutes|Bí quyết thành công trong 8 từ, 3 phút|ted|B1|phat-trien,dien-thuyet,cong-viec|1|227
NHopJHSlVo4|Keep Your Goals to Yourself|Hãy giữ mục tiêu cho riêng mình|ted|B1|phat-trien,tam-ly,dien-thuyet|0|226
0YNeyBANrTI|Forget Multitasking, Try Monotasking|Quên đa nhiệm đi, hãy thử đơn nhiệm|ted|B1|cong-viec,nghe-thuat,dien-thuyet|0|173
8_zk2DpgLCs|3 Things I Learned While My Plane Crashed|3 điều tôi học được khi máy bay gặp nạn|ted|B1|dien-thuyet,gia-dinh,tam-ly|1|303
1qmF_znXxrE|The Pursuit of Happiness Requires Free Time|Muốn hạnh phúc phải có thời gian rảnh|ted|C1|dien-thuyet,cong-viec,tam-ly|0|234
t0kACis_dJE|6 Tips for Better Sleep|6 mẹo để ngủ ngon hơn|ted|B1|suc-khoe,doi-song|1|329
l_NYrWqUR40|3 Tips to Boost Your Confidence|3 mẹo giúp bạn tự tin hơn|ted-ed|B1|phat-trien,tam-ly|1|257
J8hzJxb0rpc|What Is the World Wide Web?|World Wide Web là gì?|ted-ed|B1|cong-nghe,hoc-thuat|0|235
eo5XndJaz-Y|The Simple Story of Photosynthesis and Food|Câu chuyện đơn giản về quang hợp và thức ăn|ted-ed|B1|khoa-hoc,am-thuc|0|241
JOs-q7rXqdk|4 Ways to Tell a Great Story|4 cách kể một câu chuyện hay|ted-ed|B2|dien-thuyet,giao-tiep|0|306
jDg8DQl7ZeQ|Food Expiration Dates Don’t Mean What You Think|Hạn dùng thực phẩm không như bạn nghĩ|ted-ed|B2|am-thuc,mua-sam|0|306
wr6fQ4KpbRM|Why Is It So Hard to Break a Bad Habit?|Vì sao bỏ thói quen xấu lại khó đến vậy?|ted-ed|B2|tam-ly,suc-khoe,phat-trien|1|304
YiiLg_KbZDM|Why Is Rice So Popular?|Vì sao lúa gạo phổ biến đến thế?|ted-ed|B2|am-thuc,van-hoa,lich-su,thien-nhien|1|293
-64U7WoBrqM|Why Are Sloths So Slow?|Vì sao con lười chậm chạp?|ted-ed|B2|dong-vat,khoa-hoc|1|315
iDbdXTMnOmE|How to Manage Your Time More Effectively|Quản lý thời gian hiệu quả theo cách của máy tính|ted-ed|B2|cong-viec,cong-nghe,phat-trien|0|310
_1FY5kL_zXU|Do Animals Have Language?|Động vật có ngôn ngữ không?|ted-ed|B2|dong-vat,hoc-ngon-ngu,khoa-hoc|0|295
BN9yqF6Um98|How Long Should Your Naps Be?|Nên ngủ trưa bao lâu?|ted-ed|B2|suc-khoe,khoa-hoc|0|298
v-t1Z5-oPtU|How Stress Affects Your Body|Căng thẳng ảnh hưởng tới cơ thể thế nào?|ted-ed|C1|suc-khoe,khoa-hoc|0|283
xyQY8a-ng6g|How the Food You Eat Affects Your Brain|Thức ăn ảnh hưởng tới não bộ thế nào?|ted-ed|C1|suc-khoe,am-thuc,khoa-hoc|0|293
0yCJMt9Mx9c|How Does Artificial Intelligence Learn?|Trí tuệ nhân tạo học như thế nào?|ted-ed|C1|cong-nghe,hoc-thuat|1|297
`.trim().split("\n").map((l) => { const [yt, en, vi, ch, cefr, tp, f, d] = l.split("|"); return { yt, en, vi, channel: ch, cefr, topics: tp.split(","), featured: f === "1", duration: +d }; });

// Bản dịch tự soạn cho video chưa có phụ đề tiếng Việt chính thức (theo thứ tự câu)
export const viTranslations = {
"TUinL0C_zgE": `Biến đổi khí hậu có giống với nóng lên toàn cầu không?
Chúng tôi đã hỏi một nhà khoa học của NASA.
Không hẳn. Mỗi khái niệm có nghĩa riêng, nhưng chúng có liên quan với nhau.
Vậy nóng lên toàn cầu là gì?
Chúng ta đã chứng kiến nhiệt độ bề mặt trung bình trên toàn cầu tăng lên
trong một thế kỷ rưỡi qua, và nhiệt độ đó vẫn tiếp tục tăng.
NASA đã phân tích dữ liệu về hệ thống khí hậu Trái Đất từ nhiều nguồn và tất cả đều cho cùng một kết quả.
Trên quy mô toàn cầu, bề mặt Trái Đất đang nóng lên vì lượng khí nhà kính giữ nhiệt ngày càng tăng
được thải vào khí quyển do con người đốt nhiên liệu hoá thạch.
Đó là nóng lên toàn cầu.
Biến đổi khí hậu là một thuật ngữ bao quát hơn.
Nó cũng chỉ những thay đổi dài hạn qua nhiều thập kỷ hoặc hàng trăm năm.
Nhưng nó bao gồm mọi dạng thay đổi của khí hậu, thời tiết thông thường
có thể và đã được quan sát từ quy mô khu vực tới toàn cầu.
NASA có các thiết bị đã quan sát được nhiều tác động hiện tại của biến đổi khí hậu, như lượng băng ở Bắc Cực giảm,
hạn hán, cháy rừng gia tăng và nhiệt độ bề mặt tăng lên.
Tất cả đều là những dấu hiệu của biến đổi khí hậu.
Vậy biến đổi khí hậu có giống với nóng lên toàn cầu không?
Không hẳn. Chúng có ý nghĩa riêng, nhưng có liên quan với nhau.
Chúng tôi đã hỏi một nhà khoa học của NASA.
NASA. Một sản phẩm của NASA 360.`,
"EJXTZ5jpSmk": `Hố đen là gì?
Chúng tôi đã hỏi một nhà khoa học của NASA.
Hố đen là gì?
Thật ra cái tên này hơi gây hiểu lầm, vì hố đen không thực sự là những cái hố.
Chúng là những vùng trong không gian có lực hấp dẫn mạnh đến mức không gì thoát ra được, kể cả ánh sáng.
Các nhà khoa học biết tới hai loại kích thước hố đen khác nhau —
hố đen khối lượng sao và hố đen siêu lớn.
Hố đen khối lượng sao ra đời khi một ngôi sao khổng lồ chết đi.
Đó là ngôi sao lớn hơn Mặt Trời của chúng ta.
Những ngôi sao này đốt hết nhiên liệu hạt nhân trong lõi của chúng,
và điều đó khiến chúng sụp đổ dưới chính lực hấp dẫn của mình.
Sự sụp đổ này gây ra một vụ nổ mà ta gọi là siêu tân tinh.
Toàn bộ khối lượng của ngôi sao sụp lại thành một điểm tí hon,
và vùng của hố đen chỉ rộng vài ki-lô-mét.
Hố đen siêu lớn có thể có khối lượng bằng hàng triệu tới hàng chục tỷ ngôi sao.
Các nhà khoa học tin rằng mọi thiên hà trong vũ trụ đều chứa một hố đen siêu lớn.
Nghĩa là có tới một nghìn tỷ thiên hà trong vũ trụ.
Nhưng chúng ta chưa biết những hố đen siêu lớn này hình thành thế nào.
Và đây là lĩnh vực đang được nghiên cứu tích cực.
Điều chúng ta biết là hố đen siêu lớn đang đóng
một vai trò rất quan trọng trong sự hình thành và tiến hoá của các thiên hà,
cũng như trong hiểu biết của ta về vị trí của mình trong vũ trụ.
Chúng tôi đã hỏi một nhà khoa học của NASA.
NASA. Một sản phẩm của NASA 360.`,
"SN5-DnOHQmE": `Hiệu ứng nhà kính là gì?
Trái Đất là nơi dễ chịu cho các sinh vật.
Nhiệt độ ở đây vừa đúng để cây cối và động vật – kể cả con người – phát triển.
Vì sao Trái Đất lại đặc biệt như vậy?
Một lý do là: hiệu ứng nhà kính!
Nhà kính là một công trình có tường kính và mái kính.
Lớp kính trong suốt cho ánh nắng chiếu vào nhà kính, đồng thời giữ lại
hơi nóng của Mặt Trời bên trong. Nhờ vậy nhà kính giữ ấm cho cây, kể cả ban đêm và mùa đông.
Hiệu ứng nhà kính giữ ấm cho Trái Đất theo cách gần như tương tự.
Trái Đất không được bao quanh bởi kính, mà bởi một chiếc áo khoác bằng khí gọi là
khí quyển. Ban ngày, Mặt Trời chiếu qua khí quyển và làm ấm bề mặt Trái Đất.
Sau khi Mặt Trời lặn, bề mặt Trái Đất nguội đi.
Điều này toả nhiệt trở lại không khí.
Nhưng một phần nhiệt đó bị các khí trong khí quyển giữ lại.
Những khí giữ nhiệt này được gọi là khí nhà kính.
Carbon dioxide, hơi nước và mê-tan đều là ví dụ về khí nhà kính.
Trái Đất cần sự cân bằng khí nhà kính để duy trì nhiệt độ vừa đúng cho
các sinh vật. Nhưng một số hoạt động của con người đang làm thay đổi hiệu ứng nhà kính tự nhiên của Trái Đất.
Ví dụ, đốt nhiên liệu hoá thạch – như than và dầu – thải thêm carbon dioxide
vào khí quyển của chúng ta.
Lượng khí nhà kính dư thừa này có thể khiến khí quyển giữ ngày càng nhiều nhiệt, dẫn tới
một Trái Đất nóng hơn.
Các vệ tinh của NASA liên tục đo các loại khí trong khí quyển từ không gian.
Chúng đã ghi nhận sự gia tăng của carbon dioxide và các khí nhà kính khác.
Thông tin từ vệ tinh NASA giúp các nhà khoa học tìm ra khí nhà kính
đến từ đâu và đi vào khí quyển của chúng ta như thế nào.
Thông tin này sẽ giúp chúng ta hiểu rõ hơn tác động của khí nhà kính tới
khí hậu. Và giúp ta hiểu hơn về ngôi nhà kính rất đặc biệt mà chúng ta gọi là nhà.
Tìm hiểu thêm về Trái Đất tại NASA Climate Kids!`,
};
