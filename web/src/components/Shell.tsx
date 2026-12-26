import { BookA, Gamepad2, BookMarked, GraduationCap, Home, LogIn, LogOut, Newspaper, PlaySquare, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/actions";
import type { User } from "@/lib/auth";
import { ClientRoot, ThemeButton } from "./ClientRoot";
import { Logo } from "./Logo";

const NAV = [
  ["/", "Trang chủ", Home, "ivory", ""], ["/video", "Video", PlaySquare, "pink", ""], ["/ngu-phap", "Ngữ pháp", GraduationCap, "mint", ""], ["/tu-vung", "Từ vựng", BookMarked, "lavender", ""],
  ["/game", "Game", Gamepad2, "sky", ""], ["/tu-dien", "Từ điển", BookA, "teal", ""], ["/bang-tin", "Bảng tin", Newspaper, "peach", "hide-m"], ["/ho-so", "Hồ sơ", UserRound, "sky", ""],
] as const;
export function Shell({ user, active, theme, children }: { user: User | null; active: string; theme: string; children: React.ReactNode }) {
  return (
    <ClientRoot uid={user?.id ?? ""} voice={user?.voice}>
      <a className="skip" href="#noi-dung">Tới nội dung chính</a>
      <div className="app">
        <nav className="rail" aria-label="Điều hướng chính">
          <Link href="/" className="rail__logo hide-m" aria-label="Sổ Tay IELTS"><Logo /></Link>
          {NAV.filter(([h]) => user || h === "/" || h === "/ngu-phap" || h === "/tu-vung" || h === "/game").map(([href, label, Icon, t, c]) => (
            <Link key={href} href={href} className={`rail__item theme-${t} ${c}`} aria-current={active === href ? "page" : undefined}><span className="rail__icon"><Icon size={20} /></span>{label}</Link>
          ))}
          {user?.role === "admin" && <Link href="/quan-tri" className="rail__item theme-kraft hide-m" aria-current={active === "/quan-tri" ? "page" : undefined}><span className="rail__icon"><ShieldCheck size={20} /></span>Quản trị</Link>}
          <span className="rail__sep hide-m" />
          <ThemeButton />
          {user ? <form action={logout}><button className="rail__item theme-ivory hide-m"><span className="rail__icon"><LogOut size={18} /></span>Đăng xuất</button></form> : <Link href="/auth/login" className="rail__item theme-ivory"><span className="rail__icon"><LogIn size={18} /></span>Đăng nhập</Link>}
        </nav>
        <main id="noi-dung" className={`theme-${theme}`}>{children}</main>
      </div>
    </ClientRoot>
  );
}
