import { Camera, Copy, Tag } from "lucide-react";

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
    <section id="como-funciona" className="py-14 sm:py-16">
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
