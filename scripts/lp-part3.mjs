import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/components/landing/HowItWorks.tsx", `import { Camera, Copy, Tag } from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Joga a foto",
    description:
      "Arraste ou tire uma foto. A IA identifica marca, modelo, versão e condição.",
    icon: Camera,
    visual: (
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-white/15 bg-black/40 p-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-neutral-900 text-red-500">
          <Camera className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-neutral-400">Upload</p>
          <p className="text-sm font-medium text-white">Até 5 fotos</p>
        </div>
      </div>
    ),
  },
  {
    n: "02",
    title: "A gente põe preço",
    description: "Você recebe a faixa completa para anunciar e negociar.",
    icon: Tag,
    visual: (
      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-black/50 p-2 ring-1 ring-white/10">
          <p className="text-[10px] text-neutral-500">Mínimo</p>
          <p className="text-sm font-bold text-white">R$ 2.100</p>
        </div>
        <div className="rounded-lg bg-red-950/50 p-2 ring-1 ring-red-600/40">
          <p className="text-[10px] text-red-300">Ideal</p>
          <p className="text-sm font-bold text-red-400">R$ 2.350</p>
        </div>
        <div className="rounded-lg bg-black/50 p-2 ring-1 ring-white/10">
          <p className="text-[10px] text-neutral-500">Máximo</p>
          <p className="text-sm font-bold text-white">R$ 2.600</p>
        </div>
      </div>
    ),
  },
  {
    n: "03",
    title: "Passa pra frente",
    description:
      "Título, descrição e respostas para comprador prontas. Copiou, publicou, vendeu.",
    icon: Copy,
    visual: (
      <div className="mt-5 space-y-2">
        <div className="rounded-lg bg-black/50 px-3 py-2 text-xs text-neutral-300 ring-1 ring-white/10">
          OLX · Marketplace · WhatsApp
        </div>
        <div className="rounded-lg bg-[#e60000] px-3 py-2 text-xs font-medium text-white">
          Respostas de negociação incluídas
        </div>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Como funciona
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Da foto ao anúncio em segundos.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            Sem formulário gigante. Sem pesquisa interminável. Só o essencial
            para passar pra frente.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.n}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0f0f0f] p-6"
            >
              <div className="brush-slash absolute -right-10 top-0 h-24 w-48" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-red-500">{step.n}</span>
                  <step.icon className="h-5 w-5 text-neutral-500" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  {step.description}
                </p>
                {step.visual}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`);

w("src/components/landing/BeforeAfter.tsx", `export function BeforeAfter() {
  return (
    <section className="py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Antes × Depois
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Parece outro anúncio.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            Em cerca de 15 segundos, seu produto deixa de parecer improviso.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-3xl border border-white/10 bg-[#111] p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Sem Passa Pra Frente
            </p>
            <div className="mt-5 space-y-3 font-mono text-sm text-neutral-400">
              <p>vendo ps5</p>
              <p>R$ 3.000</p>
              <p>usado chama zap</p>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="rounded-full border border-red-600/40 bg-red-950/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-400">
              → 15 segundos
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-red-600/30 bg-[#120808] p-6">
            <div className="brush-slash absolute inset-x-0 top-0 h-16" />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                  Com Passa Pra Frente
                </p>
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Pronto para copiar
                </span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                  Preço de mercado
                </span>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <p className="font-semibold text-white">
                  PlayStation 5 Digital + 2 controles
                </p>
                <p className="text-xl font-bold text-red-400">R$ 2.350</p>
                <p className="leading-relaxed text-neutral-300">
                  PS5 Digital em excelente estado. Acompanha 2 controles
                  DualSense, cabo HDMI e fonte originais. Sem marcas visíveis.
                  Funcionando perfeitamente.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
`);

w("src/components/landing/NegotiationDemo.tsx", `import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NegotiationDemo() {
  return (
    <section className="relative py-14 sm:py-18">
      <div className="brush-slash absolute right-0 top-10 h-40 w-2/3" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Negociação
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            O comprador chamou? A IA responde.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            Negocie sem ficar travado pensando no que falar — e sem vender
            barato demais.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#0f0f0f] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Conversas reais
            </p>

            <div className="mt-5 space-y-4">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-neutral-900 px-4 py-3 text-sm text-neutral-200">
                Faz R$ 2.000?
              </div>
              <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-red-950/70 px-4 py-3 text-sm text-red-100 ring-1 ring-red-600/30">
                Consigo chegar em R$ 2.200. Está em ótimo estado e acompanha dois
                controles originais.
              </div>

              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-neutral-900 px-4 py-3 text-sm text-neutral-200">
                Qual o menor preço?
              </div>
              <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-red-950/70 px-4 py-3 text-sm text-red-100 ring-1 ring-red-600/30">
                O menor valor que consigo fazer é R$ 2.200 à vista.
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0f0f0f] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Não sabe se a proposta vale a pena?
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <p className="text-xs text-neutral-500">Comprador</p>
                <p className="mt-1 text-sm text-white">Faço R$ 2.000 hoje.</p>
              </div>
              <div className="rounded-2xl border border-red-600/30 bg-red-950/30 p-4">
                <p className="text-xs text-red-400">Passa Pra Frente</p>
                <p className="mt-1 text-sm text-white">
                  Está abaixo da faixa recomendada. Tente R$ 2.200.
                </p>
              </div>
              <div className="rounded-2xl bg-[#e60000] p-4 text-sm text-white">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                  Resposta pronta
                </p>
                <p className="mt-2">
                  Consigo fazer R$ 2.200 à vista. Está em ótimo estado e acompanha
                  dois controles.
                </p>
              </div>
            </div>

            <Button className="mt-6 w-full sm:w-auto" asChild>
              <Link href="/register">
                Negocie sem ficar pensando
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
`);

w("src/components/landing/PlatformPreviews.tsx", `const platforms = [
  {
    name: "OLX",
    label: "Título mais objetivo",
    preview: {
      title: "PS5 Digital Slim 1TB + DualSense — excelente estado",
      body: "Console Sony PlayStation 5 Digital em ótimo estado. Acompanha controle original, cabos e nota. Aceito propostas razoáveis.",
      meta: "R$ 2.450 · Salvador",
    },
  },
  {
    name: "Marketplace",
    label: "Texto otimizado para feed",
    preview: {
      title: "PlayStation 5 Digital à venda",
      body: "Estou vendendo meu PS5 Digital bem conservado. Funciona perfeitamente e acompanha DualSense original. Ideal pra quem quer jogar sem pagar preço de novo.",
      meta: "R$ 2.450 · Disponível",
    },
  },
  {
    name: "WhatsApp",
    label: "Versão curta para grupos",
    preview: {
      title: "Vendendo PS5 Digital",
      body: "Excelente estado + DualSense original\\nR$ 2.450\\nInteressados me chamem.",
      meta: "Status · Grupos · Contatos",
    },
  },
];

export function PlatformPreviews() {
  return (
    <section className="border-y border-white/5 bg-[#0a0a0a] py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Plataformas
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Um produto. Três anúncios prontos.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            A IA adapta o texto automaticamente para cada plataforma — você só
            copia e publica.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {platforms.map((platform) => (
            <div
              key={platform.name}
              className="overflow-hidden rounded-3xl border border-white/10 bg-[#111]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-white">{platform.name}</p>
                <span className="text-[11px] text-red-400">{platform.label}</span>
              </div>
              <div className="space-y-3 p-4">
                <p className="text-sm font-semibold leading-snug text-white">
                  {platform.preview.title}
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-400">
                  {platform.preview.body}
                </p>
                <p className="text-xs font-medium text-neutral-500">
                  {platform.preview.meta}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`);

w("src/components/landing/FinalCta.tsx", `import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c0c0c] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="brush-slash brush-slash-strong absolute -left-10 top-8 h-28 w-[70%]" />
          <div className="brush-slash absolute -right-16 bottom-6 h-24 w-[55%]" />

          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Tem alguma coisa parada aí?
              <br />
              <span className="text-red-500">Passa pra frente.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-neutral-400">
              Tire uma foto e descubra quanto vale em segundos. Receba anúncio
              pronto e respostas para negociar.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/register">
                  Analisar meu produto grátis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/precos">Ver planos</Link>
              </Button>
            </div>

            <p className="mt-4 text-sm text-neutral-500">
              Primeiro anúncio grátis · Sem cartão
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
`);

console.log("part3 done");
