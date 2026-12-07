// Liệt kê emoji còn sót trong giao diện (bỏ qua thư mục dữ liệu) — dùng khi rà bộ icon.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const re = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (!p.includes("src/data")) walk(p);
    } else if (/\.tsx?$/.test(f)) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((l, i) => {
          if (re.test(l)) console.log(`${p}:${i + 1}: ${l.trim().slice(0, 90)}`);
        });
    }
  }
}
walk("src");
