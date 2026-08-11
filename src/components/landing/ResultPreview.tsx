import { Check } from "lucide-react";

export function ResultPreview() {
  return (
    <section className="border-y border-border bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Resultado real em segundos
            </h2>
            <p className="mt-4 text-lg text-muted">
              Exemplo com um PlayStation 5 — preço baseado no mercado e anúncio
              otimizado para converter.
            </p>

            <ul className="mt-8 space-y-3">
              {[
                "Preço mínimo, ideal e máximo",
                "Título com palavras-chave certas",
                "Descrição completa e persuasiva",
                "Versões para cada plataforma",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-secondary">
            <div className="border-b border-border bg-card px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Exemplo — PlayStation 5
              </p>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Mínimo", value: "R$ 2.100" },
                  { label: "Ideal", value: "R$ 2.350", highlight: true },
                  { label: "Máximo", value: "R$ 2.600" },
                ].map((price) => (
                  <div
                    key={price.label}
                    className={`rounded-xl p-3 text-center ${
                      price.highlight
                        ? "border-2 border-primary bg-accent"
                        : "border border-border bg-card"
                    }`}
                  >
                    <p className="text-[10px] font-medium uppercase text-muted">
                      {price.label}
                    </p>
                    <p
                      className={`mt-1 text-sm font-bold ${
                        price.highlight ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {price.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted">Título</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  PlayStation 5 Digital — 2 controles, cabos originais, pouco uso
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted">Descrição</p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                  PS5 Edição Digital em excelente estado. Acompanha 2 controles
                  DualSense, cabo HDMI e fonte originais. Sem marcas de uso
                  visíveis. Funcionando perfeitamente. Retirada em mãos ou envio
                  a combinar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
