export function Logo({ size = 40 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden><rect x="7" y="5" width="34" height="38" rx="8" fill="#c23a70" /><path d="M14 5v38" stroke="#fad9e5" strokeWidth="3" /><path d="M22 16.5v15l12-7.5z" fill="#fffdf8" /></svg>;
}
