const steps = [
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
                <span className="ppf-flow-dot inline-block h-1.5 w-1.5 rounded-full bg-red-500" style={{ animationDelay: `${index * 0.25}s` }} />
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
