const platforms = [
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
      body: "Excelente estado + DualSense original\nR$ 2.450\nInteressados me chamem.",
      meta: "Status · Grupos · Contatos",
    },
  },
];

export function PlatformPreviews() {
  return (
    <section className="border-y border-white/5 bg-[#0a0a0a] py-14 sm:py-16">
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
