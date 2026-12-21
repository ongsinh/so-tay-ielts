"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <main className="auth theme-pink"><div className="card empty"><h1 className="t-display">Trang gặp lỗi</h1><p>Có thể do mất kết nối. Tiến độ của bạn vẫn được giữ.</p><button className="btn btn--primary" onClick={reset}>Tải lại</button></div></main>; }
