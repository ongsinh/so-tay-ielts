import { readFileSync } from "node:fs";
import { closeDb, q } from "../src/lib/db";
await q(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
console.log("Đã áp dụng lược đồ:", (await q("select count(*) n from information_schema.tables where table_schema='public'"))[0].n, "bảng");
await closeDb();
