"use client";

import {
  Camera,
  Lightbulb,
  Search,
  Shield,
  Sparkles,
  Sun,
} from "lucide-react";

const TIPS = [
  {
    icon: Camera,
    title: "Fotografe o produto inteiro",
    text: "Mostre o item de frente, sem cortes.",
  },
  {
    icon: Search,
    title: "Mostre detalhes importantes",
    text: "Marca, modelo, tela, botões e etiqueta.",
  },
  {
    icon: Shield,
    title: "Registre defeitos com honestidade",
    text: "Arranhões e marcas aumentam a confiança.",
  },
  {
    icon: Sun,
    title: "Use boa iluminação natural",
    text: "Evite flash forte e fundos bagunçados.",
  },
] as const;

const NEXT_STEPS = [
  {
    title: "A IA identifica o produto",
    text: "Categoria, marca e modelo em segundos.",
  },
  {
    title: "Sugere o preço ideal",
    text: "Com base no mercado e no estado do item.",
  },
  {
    title: "Cria o anúncio pronto",
    text: "Título, descrição e textos para copiar.",
  },
] as const;

export function UploadSidePanel() {
  return (
    <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
      <div className="rounded-3xl border border-white/5 bg-[#111] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-[#e60000]" />
          <h3 className="text-sm font-semibold text-white">
            Dicas para fotos melhores
          </h3>
        </div>
        <ul className="space-y-4">
          {TIPS.map((tip) => (
            <li key={tip.title} className="flex gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e60000]/10 text-[#e60000] ring-1 ring-red-800/40">
                <tip.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-white">
                  {tip.title}
                </span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {tip.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-white/5 bg-[#111] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#e60000]" />
          <h3 className="text-sm font-semibold text-white">
            O que acontece depois?
          </h3>
        </div>
        <ol className="space-y-4">
          {NEXT_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e60000] text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="min-w-0 pt-0.5">
                <span className="block text-sm font-medium text-white">
                  {step.title}
                </span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {step.text}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
