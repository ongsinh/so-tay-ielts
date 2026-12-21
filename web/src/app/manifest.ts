import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Sổ Tay IELTS", short_name: "Sổ Tay IELTS", description: "Luyện nghe, ngữ pháp và từ vựng IELTS cho người Việt.", lang: "vi", start_url: "/", display: "standalone", background_color: "#f6f6f2", theme_color: "#f6f6f2",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
    shortcuts: [{ name: "Ôn từ vựng", url: "/tu-vung/on" }, { name: "Bộ từ", url: "/tu-vung/bo" }] };
}
