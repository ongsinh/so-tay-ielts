// Lịch ôn 5 mức nằm ở vocab/core.ts; tệp này chỉ giữ cách hiển thị khoảng cách.
export const fmtInterval = (d: number) => (d < 30 ? `${Math.max(1, Math.round(d))} ngày` : `${Math.round(d / 30)} tháng`);
