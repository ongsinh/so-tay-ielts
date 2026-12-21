import Link from "next/link";
export default function NotFound() { return <main className="auth theme-pink"><div className="card empty"><h1 className="t-display">Không tìm thấy trang</h1><p>Bài học có thể đã hết hạn 30 ngày hoặc bị gỡ khỏi thư viện.</p><Link href="/video" className="btn btn--primary">Về thư viện video</Link></div></main>; }
