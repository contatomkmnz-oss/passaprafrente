import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/components/landing/HeroMockup.tsx", `"use client";

import * as React from "react";
import { Camera, Check, Sparkles } from "lucide-react";

const STEPS = [
  "foto",
  "id",
  "preco",
  "anuncio",
] as const;

export function HeroMockup() {
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % STEPS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="brush-slash brush-slash-strong absolute -right-6 top-10 h-40 w-[120%] rounded-full" />
      <div className="brush-slash absolute -left-8 bottom-16 h-24 w-[90%] rounded-full" />

      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0c0c0c] shadow-2xl shadow-red-950/40">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Passar pra frente
          </span>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          {/* Foto */}
          <div
            className={\`rounded-2xl border border-white/10 bg-black/40 p-3 transition-all duration-500 \${
              step >= 0 ? "opacity-100" : "opacity-40"
            }\`}
          >
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/10 sm:h-20 sm:w-20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1606144042614-b2417e232c70?auto=format&fit=crop&w=240&q=80"
                  alt="PlayStation 5"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-end justify-start bg-gradient-to-t from-black/50 to-transparent p-1.5">
                  <Camera className="h-3.5 w-3.5 text-white" />
                </span>
              </div>
              <div>
                <p className="text-xs font-medium text-red-400">Foto enviada</p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  Console branco · 2 fotos
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="h-5 w-px bg-gradient-to-b from-red-600 to-transparent" />
          </div>

          {/* Identificado */}
          <div
            className={\`rounded-2xl border p-4 transition-all duration-500 \${
              step >= 1
                ? "border-red-600/50 bg-red-950/30 opacity-100"
                : "border-white/10 bg-black/20 opacity-45"
            }\`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-red-400">
                  Produto identificado
                </p>
                <p className="mt-1 text-base font-semibold text-white sm:text-lg">
                  PlayStation 5 Digital
                </p>
                <p className="mt-0.5 text-xs text-neutral-400">
                  Sony · Muito bom estado · DualSense
                </p>
              </div>
              <Sparkles className="h-4 w-4 shrink-0 text-red-500" />
            </div>
          </div>

          <div className="flex justify-center">
            <div className="h-5 w-px bg-gradient-to-b from-red-600/80 to-transparent" />
          </div>

          {/* Preço */}
          <div
            className={\`rounded-2xl border border-white/10 bg-black/40 p-4 transition-all duration-500 \${
              step >= 2 ? "opacity-100" : "opacity-40"
            }\`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Quanto vale
            </p>
            <p className="mt-2 text-sm text-neutral-300">
              Vale entre{" "}
              <span className="font-semibold text-white">R$ 2.100</span> e{" "}
              <span className="font-semibold text-white">R$ 2.600</span>
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-neutral-900/80 p-2.5 ring-1 ring-white/5">
                <p className="text-[10px] text-neutral-500">Anuncie por</p>
                <p className="text-sm font-bold text-white">R$ 2.450</p>
              </div>
              <div className="rounded-xl bg-red-950/60 p-2.5 ring-1 ring-red-600/40">
                <p className="text-[10px] text-red-300">Ideal</p>
                <p className="text-sm font-bold text-red-400">R$ 2.350</p>
              </div>
              <div className="rounded-xl bg-neutral-900/80 p-2.5 ring-1 ring-white/5">
                <p className="text-[10px] text-neutral-500">Não aceite</p>
                <p className="text-sm font-bold text-white">&lt; R$ 2.100</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="h-5 w-px bg-gradient-to-b from-red-600/60 to-transparent" />
          </div>

          {/* Anúncio */}
          <div
            className={\`rounded-2xl bg-[#e60000] p-4 text-white transition-all duration-500 \${
              step >= 3 ? "opacity-100" : "opacity-50"
            }\`}
          >
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-wide">
                Anúncio pronto
              </p>
            </div>
            <p className="mt-2 text-sm font-semibold leading-snug">
              PlayStation 5 Digital + 2 controles — excelente estado
            </p>
            <p className="mt-1 text-xs text-white/80">
              Pronto para OLX · Marketplace · WhatsApp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
`);

w("src/components/landing/FlowStrip.tsx", `const steps = [
  "Você manda a foto",
  "A IA descobre o produto",
  "Calcula o preço",
  "Escreve o anúncio",
  "Você vende",
];

export function FlowStrip() {
  return (
    <section className="border-y border-white/5 bg-[#0a0a0a]">
      <div className="mx-auto max-w-6xl overflow-x-auto px-4 py-4 sm:px-6">
        <div className="flex min-w-max items-center justify-center gap-2 sm:min-w-0 sm:flex-wrap sm:gap-3">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black px-3 py-1.5 text-xs font-medium text-neutral-200 sm:text-sm">
                <span className="ppf-flow-dot inline-block h-1.5 w-1.5 rounded-full bg-red-500" style={{ animationDelay: \`\${index * 0.25}s\` }} />
                {step}
              </span>
              {index < steps.length - 1 && (
                <span className="text-red-600" aria-hidden>
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`);

w("src/components/landing/PriceExamples.tsx", `import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const examples = [
  {
    name: "iPhone 15 Pro",
    range: "R$ 4.100 – R$ 4.800",
    image:
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "PlayStation 5",
    range: "R$ 2.100 – R$ 2.600",
    image:
      "https://images.unsplash.com/photo-1606144042614-b2417e232c70?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Notebook Dell",
    range: "R$ 1.900 – R$ 2.400",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "AirPods Pro",
    range: "R$ 900 – R$ 1.150",
    image:
      "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=400&q=80",
  },
];

export function PriceExamples() {
  return (
    <section className="relative py-14 sm:py-18">
      <div className="brush-slash absolute left-0 top-1/2 h-32 w-1/2 -translate-y-1/2" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Quanto vale isso?
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Não chute o preço.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            Veja quanto seu produto realmente pode valer — e anuncie com
            segurança.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {examples.map((item) => (
            <div
              key={item.name}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f0f] transition-colors hover:border-red-600/40"
            >
              <div className="relative h-28 overflow-hidden bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="mt-1 text-base font-bold text-red-400">
                  {item.range}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Button size="lg" asChild>
            <Link href="/register">
              Analisar meu produto
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
`);

console.log("part2 done");
