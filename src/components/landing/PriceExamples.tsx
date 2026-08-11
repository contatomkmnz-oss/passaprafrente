import Link from "next/link";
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
    <section className="relative py-14 sm:py-16">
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
