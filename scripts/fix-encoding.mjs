import fs from "fs";
import path from "path";
const root = path.resolve("src");
function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx?|css|mjs)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}
let fixed = 0;
for (const file of walk(root)) {
  const buf = fs.readFileSync(file);
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    const text = buf.toString("utf16le").replace(/^\uFEFF/, "");
    fs.writeFileSync(file, text, "utf8");
    fixed++;
    continue;
  }
  if (buf.includes(0x00) && buf.length > 10) {
    const text = buf.toString("utf16le").replace(/^\uFEFF/, "");
    fs.writeFileSync(file, text, "utf8");
    fixed++;
  }
}
console.log("Fixed", fixed, "files");