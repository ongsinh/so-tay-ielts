import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { AiConsent, Reminder, StudyPrefs } from "@/components/vocab/Settings";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { STEPS } from "@/lib/vocab/core";
import { pushKey } from "@/lib/vocab/push";
import { prefs } from "@/lib/vocab/server";
export const metadata = { title: "Cài đặt từ vựng" };
export default async function Page() {
  const u = await requireUser("/tu-vung/cai-dat"), [p, hours] = await Promise.all([prefs(u.id), q<{ endpoint: string; hour: number }>("select endpoint,hour from v_push where user_id=$1", [u.id])]);
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack"><VocabHead active="/tu-vung/cai-dat" title="Cài đặt từ vựng" /><div className="cols"><div className="stack"><StudyPrefs p={p} voice={u.voice} /><Reminder vapid={pushKey()} hours={hours} /></div>
    <div className="stack"><section className="card stack-s"><h2 className="t-h2">Lịch ôn hoạt động ra sao</h2><p>Mỗi từ có 5 mức. Nhớ đúng khi tới hạn thì lên một mức và lâu hơn mới hỏi lại.</p><ol className="steps">{STEPS.map((d, i) => <li key={d}><span className={`chip lv lv--${i + 1}`}>Mức {i + 1}</span><b className="num">{d} ngày</b></li>)}</ol><ul className="bul"><li>Trả lời sai thì về mức 1, hỏi lại ngày mai.</li><li>Đã thuộc (mức 5) mà vẫn nhớ thì giãn tiếp 32 rồi 64 ngày.</li><li>Ôn sớm mà đúng thì lịch giữ nguyên.</li><li>Mỗi mức của một từ chỉ cộng XP một lần.</li></ul></section>
      <AiConsent on={p.ai} /><section className="card stack-s"><h2 className="t-h2">Dữ liệu của bạn</h2><p className="t-small">Kho từ, danh sách và mức thuộc được giữ tới khi bạn xoá tài khoản. Nhật ký từng lượt ôn tự xoá sau 90 ngày. Từ đã xoá khôi phục được ngay sau khi xoá, sau đó bị dọn hẳn.</p><p className="t-small">Nghĩa của từ ngoài bộ từ hệ thống lấy từ Wiktionary tiếng Việt, giấy phép CC BY-SA.</p></section></div></div></div></Shell>;
}
