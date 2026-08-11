import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

// Update constants tagline
const constantsPath = path.join(root, "src/config/constants.ts");
let constants = fs.readFileSync(constantsPath, "utf8");
constants = constants.replace(
  /export const APP_TAGLINE = ".*";/,
  'export const APP_TAGLINE = "Descubra quanto vale. Anuncie certo. Venda mais rápido.";'
);
constants = constants.replace(
  /export const APP_DESCRIPTION =\n  ".*";/,
  'export const APP_DESCRIPTION =\n  "Descubra quanto seu produto vale, receba um anúncio pronto e negocie com respostas feitas pela IA.";'
);
if (!constants.includes("Descubra quanto vale")) {
  constants = constants.replace(
    'export const APP_TAGLINE = "Venda melhor. Saiba quanto cobrar.";',
    'export const APP_TAGLINE = "Descubra quanto vale. Anuncie certo. Venda mais rápido.";'
  );
  constants = constants.replace(
    'export const APP_DESCRIPTION =\n  "Envie as fotos do seu produto e receba preço sugerido, anúncio pronto e respostas para negociar com compradores.";',
    'export const APP_DESCRIPTION =\n  "Descubra quanto seu produto vale, receba um anúncio pronto e negocie com respostas feitas pela IA.";'
  );
}
fs.writeFileSync(constantsPath, constants, "utf8");
console.log("constants updated");

w("src/components/Logo.tsx", `import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { APP_NAME } from "@/config/constants";

type LogoProps = {
  href?: string;
  className?: string;
  /** full = wordmark image, mark = P icon only, brand = P icon + clean text */
  variant?: "full" | "mark" | "brand";
  priority?: boolean;
};

export function Logo({
  href = "/",
  className,
  variant = "brand",
  priority = false,
}: LogoProps) {
  if (variant === "brand") {
    const content = (
      <span className={cn("inline-flex items-center gap-2.5", className)}>
        <Image
          src="/icon.png"
          alt=""
          width={36}
          height={36}
          priority={priority}
          className="h-8 w-8 rounded-lg object-cover sm:h-9 sm:w-9"
        />
        <span className="text-base font-semibold tracking-tight text-white sm:text-lg">
          PassaPraFrente
        </span>
      </span>
    );
    if (!href) return content;
    return (
      <Link href={href} className="inline-flex shrink-0 items-center" aria-label={APP_NAME}>
        {content}
      </Link>
    );
  }

  const image = (
    <Image
      src={variant === "mark" ? "/icon.png" : "/logo.png"}
      alt={APP_NAME}
      width={variant === "mark" ? 64 : 320}
      height={variant === "mark" ? 64 : 96}
      priority={priority}
      className={cn(
        variant === "mark"
          ? "h-8 w-8 rounded-lg object-cover sm:h-9 sm:w-9"
          : "h-9 w-auto object-contain object-left sm:h-10",
        className,
      )}
    />
  );

  if (!href) return image;

  return (
    <Link href={href} className="inline-flex shrink-0 items-center" aria-label={APP_NAME}>
      {image}
    </Link>
  );
}
`);

w("src/components/layout/MarketingHeader.tsx", `import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-black/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" variant="brand" priority />

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/precos"
            className="hidden text-sm font-medium text-neutral-400 transition-colors hover:text-white sm:inline"
          >
            Preços
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Entrar</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">Passar pra frente</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
`);

// Brush accent CSS additions
const cssPath = path.join(root, "src/app/globals.css");
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes("brush-slash")) {
  css += `

/* Identidade Passa Pra Frente */
.brush-slash {
  position: absolute;
  pointer-events: none;
  background: linear-gradient(105deg, transparent 0%, #e60000 35%, #ff1a1a 55%, transparent 100%);
  opacity: 0.18;
  filter: blur(0.5px);
  transform: skewX(-18deg);
}

.brush-slash-strong {
  opacity: 0.28;
}

@keyframes ppf-flow {
  0%, 100% { opacity: 0.45; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}

@keyframes ppf-step {
  0% { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}

.ppf-flow-dot {
  animation: ppf-flow 2.4s ease-in-out infinite;
}

.ppf-step-in {
  animation: ppf-step 0.55s ease-out both;
}
`;
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("css identity added");
}
