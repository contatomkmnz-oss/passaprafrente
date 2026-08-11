export function BeforeAfter() {
  return (
    <section className="py-14 sm:py-16">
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
