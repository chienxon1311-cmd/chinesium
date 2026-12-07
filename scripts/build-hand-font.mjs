// Cắt font LXGW WenKai chỉ giữ các chữ trong src/lib/hand-phrases.ts (để file nhẹ).
// Cần: npm i -D @fontsource/lxgw-wenkai (tạm thời) + python fonttools + brotli.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const src = readFileSync(new URL("../src/lib/hand-phrases.ts", import.meta.url), "utf8");
const chars = [...new Set([...src.matchAll(/"([^"]*)"/g)].map((m) => m[1]).join("") + "，。！？…、")].join("");
writeFileSync("/tmp/hand-chars.txt", chars);
execFileSync("pyftsubset", [
  "node_modules/@fontsource/lxgw-wenkai/files/lxgw-wenkai-latin-500-normal.woff2",
  "--text-file=/tmp/hand-chars.txt",
  "--flavor=woff2",
  "--output-file=public/fonts/lxgw-wenkai-hand.woff2",
  "--layout-features=*",
]);
console.log("Đã tạo font viết tay với", chars.length, "chữ");
