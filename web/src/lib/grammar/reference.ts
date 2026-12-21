// Bảng tra cứu tự soạn: động từ bất quy tắc, khác biệt Anh – Mỹ.
export const IRREGULAR: [string, string, string, string][] = `be|was / were|been|thì, là
beat|beat|beaten|đánh bại
become|became|become|trở thành
begin|began|begun|bắt đầu
bend|bent|bent|uốn cong, cúi
bite|bit|bitten|cắn
blow|blew|blown|thổi
break|broke|broken|làm vỡ
bring|brought|brought|mang đến
build|built|built|xây
burn|burnt / burned|burnt / burned|đốt cháy
buy|bought|bought|mua
catch|caught|caught|bắt
choose|chose|chosen|chọn
come|came|come|đến
cost|cost|cost|có giá
cut|cut|cut|cắt
deal|dealt|dealt|xử lý
dig|dug|dug|đào
do|did|done|làm
draw|drew|drawn|vẽ
dream|dreamt / dreamed|dreamt / dreamed|mơ
drink|drank|drunk|uống
drive|drove|driven|lái
eat|ate|eaten|ăn
fall|fell|fallen|ngã
feed|fed|fed|cho ăn
feel|felt|felt|cảm thấy
fight|fought|fought|chiến đấu
find|found|found|tìm thấy
fly|flew|flown|bay
forbid|forbade|forbidden|cấm
forget|forgot|forgotten|quên
forgive|forgave|forgiven|tha thứ
freeze|froze|frozen|đóng băng
get|got|got / gotten (Mỹ)|có được
give|gave|given|cho
go|went|gone / been|đi
grow|grew|grown|lớn lên
hang|hung|hung|treo
have|had|had|có
hear|heard|heard|nghe
hide|hid|hidden|giấu
hit|hit|hit|đánh
hold|held|held|cầm
hurt|hurt|hurt|làm đau
keep|kept|kept|giữ
know|knew|known|biết
lay|laid|laid|đặt, bày
lead|led|led|dẫn dắt
learn|learnt / learned|learnt / learned|học
leave|left|left|rời đi
lend|lent|lent|cho mượn
let|let|let|để cho
lie|lay|lain|nằm
light|lit|lit|thắp
lose|lost|lost|mất
make|made|made|làm ra
mean|meant|meant|có nghĩa
meet|met|met|gặp
pay|paid|paid|trả tiền
put|put|put|đặt
read|read|read|đọc
ride|rode|ridden|cưỡi, đi xe
ring|rang|rung|reo, gọi
rise|rose|risen|tăng, mọc
run|ran|run|chạy
say|said|said|nói
see|saw|seen|thấy
sell|sold|sold|bán
send|sent|sent|gửi
set|set|set|đặt, thiết lập
shake|shook|shaken|lắc
shine|shone|shone|chiếu sáng
shoot|shot|shot|bắn
show|showed|shown|cho xem
shut|shut|shut|đóng
sing|sang|sung|hát
sink|sank|sunk|chìm
sit|sat|sat|ngồi
sleep|slept|slept|ngủ
speak|spoke|spoken|nói
spend|spent|spent|tiêu, dành
spread|spread|spread|lan ra
stand|stood|stood|đứng
steal|stole|stolen|ăn trộm
stick|stuck|stuck|dán, kẹt
swear|swore|sworn|thề, chửi thề
swim|swam|swum|bơi
take|took|taken|lấy
teach|taught|taught|dạy
tear|tore|torn|xé
tell|told|told|kể
think|thought|thought|nghĩ
throw|threw|thrown|ném
understand|understood|understood|hiểu
wake|woke|woken|thức dậy
wear|wore|worn|mặc
win|won|won|thắng
write|wrote|written|viết`.split("\n").map((l) => l.split("|") as [string, string, string, string]);
export const UK_US: [string, string, string, string][] = `autumn|fall|mùa thu|Từ vựng
flat|apartment|căn hộ|Từ vựng
lift|elevator|thang máy|Từ vựng
lorry|truck|xe tải|Từ vựng
holiday|vacation|kỳ nghỉ|Từ vựng
luggage|baggage|hành lý|Từ vựng
pavement|sidewalk|vỉa hè|Từ vựng
petrol|gas|xăng|Từ vựng
rubbish|garbage, trash|rác|Từ vựng
shop|store|cửa hàng|Từ vựng
sweets|candy|kẹo|Từ vựng
trousers|pants|quần dài|Từ vựng
trainers|sneakers|giày thể thao|Từ vựng
underground|subway|tàu điện ngầm|Từ vựng
bill (nhà hàng)|check|hoá đơn|Từ vựng
chemist's|pharmacy, drugstore|hiệu thuốc|Từ vựng
football|soccer|bóng đá|Từ vựng
mobile phone|cell phone|điện thoại di động|Từ vựng
postman|mailman|người đưa thư|Từ vựng
queue|line|hàng người xếp|Từ vựng
timetable|schedule|thời khoá biểu|Từ vựng
colour, favourite|color, favorite|màu, yêu thích|Chính tả
centre, theatre|center, theater|trung tâm, nhà hát|Chính tả
organise, realise|organize, realize|tổ chức, nhận ra|Chính tả
travelled, travelling|traveled, traveling|đã/đang đi lại|Chính tả
catalogue, dialogue|catalog, dialog|danh mục, đối thoại|Chính tả
defence, licence|defense, license|quốc phòng, giấy phép|Chính tả
programme|program|chương trình|Chính tả
I've just eaten.|I just ate.|Tôi vừa ăn xong.|Ngữ pháp
Have you got a pen?|Do you have a pen?|Bạn có bút không?|Ngữ pháp
at the weekend|on the weekend|vào cuối tuần|Ngữ pháp
in hospital|in the hospital|nằm viện|Ngữ pháp
He's got better.|He's gotten better.|Anh ấy đã khá hơn.|Ngữ pháp
Shall I open it?|Should I open it?|Tôi mở nhé?|Ngữ pháp
different from / to|different from / than|khác với|Ngữ pháp
the team are / is|the team is|đội (động từ số ít hay số nhiều)|Ngữ pháp
Monday to Friday|Monday through Friday|từ thứ hai đến thứ sáu|Ngữ pháp
ten past three|ten after three|ba giờ mười|Ngữ pháp
12 May (12/5)|May 12 (5/12)|ngày 12 tháng 5|Ngữ pháp`.split("\n").map((l) => l.split("|") as [string, string, string, string]);
