"use client";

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
            className={`rounded-2xl border border-white/10 bg-black/40 p-3 transition-all duration-500 ${
              step >= 0 ? "opacity-100" : "opacity-40"
            }`}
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
            className={`rounded-2xl border p-4 transition-all duration-500 ${
              step >= 1
                ? "border-red-600/50 bg-red-950/30 opacity-100"
                : "border-white/10 bg-black/20 opacity-45"
            }`}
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
            className={`rounded-2xl border border-white/10 bg-black/40 p-4 transition-all duration-500 ${
              step >= 2 ? "opacity-100" : "opacity-40"
            }`}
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
            className={`rounded-2xl bg-[#e60000] p-4 text-white transition-all duration-500 ${
              step >= 3 ? "opacity-100" : "opacity-50"
            }`}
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
