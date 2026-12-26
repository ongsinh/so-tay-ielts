// Thông tin hiển thị của 6 game và 3 cuốn sách, dùng được ở cả máy chủ và trình duyệt.
import type { Book, GameNo, Reason } from "./engine";

export const GAMES = [
  { g: 1, slug: "thu-mon", name: "Thủ môn bắt bóng", theme: "sky", desc: "10 câu trắc nghiệm, chọn đúng để sút bóng vào lưới.", art: "/game/img/objects/football.webp", bg: "/game/img/backgrounds/stadium.svg",
    rules: ["Có 10 câu hỏi, mỗi câu có 4 đáp án A, B, C, D. Bấm chuột hoặc phím A–D, 1–4 để chọn.", "Chọn đúng thì bóng vào lưới, được 10 điểm. Chọn sai thì thủ môn bắt được bóng, không bị trừ điểm.", "Đã chọn thì không đổi được. Trả lời lần lượt, không quay lại câu trước.", "Lượt chơi kết thúc khi xong 10 câu hoặc hết 20 phút."] },
  { g: 2, slug: "ghep-cap", name: "Chọn cặp tương ứng", theme: "pink", desc: "Ghép 10 cặp từ tiếng Anh với nghĩa hoặc hình.", art: "/game/img/characters/girl.webp", bg: "/game/img/backgrounds/pink-garden.svg",
    rules: ["Bấm lần lượt 2 ô cùng nghĩa: một ô tiếng Anh và một ô hình hoặc nghĩa tiếng Việt.", "Ghép đúng thì 2 ô biến mất, được 10 điểm.", "Sai 3 lần liên tiếp thì thua. Ghép đúng một cặp thì số lần sai liên tiếp về 0.", "Lượt chơi kết thúc khi xoá hết ô, sai 3 lần liên tiếp hoặc hết 20 phút."] },
  { g: 3, slug: "gau-mat", name: "Giúp Gấu lấy mật", theme: "kraft", desc: "Dẫn Gấu qua mê cung, trả lời câu hỏi để mở đường.", art: "/game/img/objects/honey-pot.webp", bg: "/game/img/backgrounds/forest.svg",
    rules: ["Dùng phím mũi tên hoặc 4 nút mũi tên để đưa Gấu tới lọ mật.", "Gặp ô dấu hỏi phải trả lời câu hỏi. Đúng thì Gấu đi vào ô, được 10 điểm. Sai thì ô hoá đá, phải tìm đường khác.", "Tới được lọ mật thì được trọn 100 điểm.", "Thua khi mọi đường tới lọ mật bị chặn hoặc hết 20 phút."] },
  { g: 5, slug: "thu-tu-cau", name: "Thứ tự nào đúng?", theme: "mint", desc: "Xếp các mảnh giấy thành câu tiếng Anh đúng.", art: "/game/img/characters/student-idle.svg", bg: "/game/img/backgrounds/classroom.svg",
    rules: ["Có 10 câu. Bấm lần lượt các mảnh giấy để xếp vào ô trống đầu tiên trên bảng, hoặc bấm phím số 1–6.", "Bấm một mảnh đã xếp (hoặc phím Backspace) để trả nó về chỗ cũ.", "Xếp đủ mảnh rồi bấm Submit (hoặc Enter). Câu đúng được 10 điểm. Sai thì xem câu đúng rồi sang câu tiếp.", "Lượt chơi kết thúc khi xong 10 câu hoặc hết 20 phút."] },
  { g: 6, slug: "chu-khi", name: "Chú khỉ thông minh", theme: "kraft", desc: "Bấm tấm biển tiếng Anh cùng nghĩa với biển khỉ cầm.", art: "/game/img/characters/monkey-3d.webp", bg: "/game/img/backgrounds/jungle.svg",
    rules: ["Các tấm biển tiếng Anh chạy trên băng chuyền từ phải sang trái. Khỉ cầm một biển ghi nghĩa tiếng Việt.", "Bấm tấm biển đang chạy cùng nghĩa với biển khỉ cầm. Đúng thì được 10 điểm, khỉ giơ biển mới.", "Chọn sai được chọn lại. Sai 3 lần liên tiếp là thua. Treo đúng một biển thì số lần sai liên tiếp về 0.", "Lượt chơi kết thúc khi treo đủ 10 biển, sai 3 lần liên tiếp hoặc hết 20 phút."] },
  { g: 8, slug: "chu-thua", name: "Loại chữ cái thừa", theme: "pink", desc: "Mỗi từ thừa một chữ cái, tìm và bỏ chữ đó đi.", art: "/game/img/characters/chick-hatching.webp", bg: "/game/img/backgrounds/meadow.svg",
    rules: ["Có 10 từ tiếng Anh, mỗi từ bị thừa đúng 1 chữ cái.", "Bấm vào chữ cái thừa để tách nó ra. Bấm chữ khác thì đổi lựa chọn, bấm lại thì bỏ chọn. Bàn phím: ← → để chọn ô, phím cách để tách chữ.", "Bấm Submit (hoặc Enter). Đúng được 10 điểm. Sai thì xem chữ thừa và từ đúng rồi sang câu tiếp.", "Lượt chơi kết thúc khi xong 10 từ hoặc hết 20 phút."] },
] as const satisfies readonly { g: GameNo; [k: string]: unknown }[];
export type GameMeta = (typeof GAMES)[number];
export const gameBySlug = (s: string) => GAMES.find((x) => x.slug === s);
export const gameByNo = (g: number) => GAMES.find((x) => x.g === g)!;
/** ND-25: mỗi chặng tối đa 600 điểm (6 game x 100). */
export const SET_MAX = GAMES.length * 100;

export const BOOKS: { id: Book; name: string; level: string; theme: string }[] = [
  { id: "B1", name: "Destination B1", level: "B1", theme: "mint" },
  { id: "B2", name: "Destination B2", level: "B2", theme: "sky" },
  { id: "C", name: "Destination C1 & C2", level: "C1, C2", theme: "lavender" },
];
export const REASON: Record<Reason, string> = { completed: "Hoàn thành", time_up: "Hết giờ", three_wrong: "Sai 3 lần liên tiếp", no_path: "Mọi đường đã bị chặn", quit: "Bỏ dở" };
export const SAMPLE_SET = "B1-01"; // bộ mẫu cho khách chơi thử
export const AVATARS = ["fox", "cat", "dog", "koala", "lion", "panda", "tiger", "boy", "girl", "child", "man", "woman"];
export const fmtClock = (sec: number) => { const s = Math.max(0, Math.ceil(sec)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
