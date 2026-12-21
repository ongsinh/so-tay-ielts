// Cấp quyền quản trị: npm run db:admin -- email@vi-du.com
import { closeDb, one } from "../src/lib/db";
const mail = process.argv[2]?.trim().toLowerCase();
const u = mail && (await one("update users set role='admin' where email=$1 returning email", [mail]));
console.log(u ? `Đã cấp quyền quản trị cho ${u.email}` : "Không tìm thấy tài khoản. Hãy đăng ký trên web trước, rồi chạy: npm run db:admin -- <email>");
await closeDb();
