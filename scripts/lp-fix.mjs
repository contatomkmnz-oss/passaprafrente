import fs from "fs";

const p = "C:/Users/Maciel/Projects/vende-facil/src/config/constants.ts";
let s = fs.readFileSync(p, "utf8");
s = s.replace(
  /export const APP_TAGLINE = ".*?";/,
  'export const APP_TAGLINE = "Descubra quanto vale. Anuncie certo. Venda mais rápido.";',
);
s = s.replace(
  /export const APP_DESCRIPTION =[\s\S]*?;\n/,
  'export const APP_DESCRIPTION =\n  "Descubra quanto seu produto vale, receba um anúncio pronto e negocie com respostas feitas pela IA.";\n',
);
fs.writeFileSync(p, s, "utf8");
console.log(fs.readFileSync(p, "utf8").split("\n").slice(0, 5).join("\n"));

for (const file of [
  "src/components/landing/HowItWorks.tsx",
  "src/components/landing/BeforeAfter.tsx",
  "src/components/landing/NegotiationDemo.tsx",
  "src/components/landing/PlatformPreviews.tsx",
  "src/components/landing/PriceExamples.tsx",
]) {
  const full = `C:/Users/Maciel/Projects/vende-facil/${file}`;
  let c = fs.readFileSync(full, "utf8");
  const n = c.replaceAll("sm:py-18", "sm:py-16");
  if (n !== c) {
    fs.writeFileSync(full, n, "utf8");
    console.log("fixed", file);
  }
}

const sidebar = "C:/Users/Maciel/Projects/vende-facil/src/components/layout/DesktopSidebar.tsx";
let sc = fs.readFileSync(sidebar, "utf8");
sc = sc.replace(
  'variant="full" className="h-8 w-auto max-w-[160px]"',
  'variant="brand"',
);
fs.writeFileSync(sidebar, sc, "utf8");

const ah = "C:/Users/Maciel/Projects/vende-facil/src/components/layout/AppHeader.tsx";
let ac = fs.readFileSync(ah, "utf8");
ac = ac.replace(
  'variant="full" className="h-7 w-auto max-w-[140px]"',
  'variant="mark" className="h-8 w-8"',
);
fs.writeFileSync(ah, ac, "utf8");
console.log("done");
