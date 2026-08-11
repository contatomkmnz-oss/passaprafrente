"use client";

import * as React from "react";
import Link from "next/link";
import { PlusCircle, Search, ShoppingBag } from "lucide-react";

import { AdCard } from "@/components/ads/AdCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Ad, AdStatus } from "@/types";

type FilterKey = "all" | AdStatus;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "generated", label: "Gerados" },
  { key: "sold", label: "Vendidos" },
  { key: "draft", label: "Rascunhos" },
];

interface AdListClientProps {
  ads: Ad[];
  thumbnails: Record<string, string | null>;
}

function AdListClient({ ads, thumbnails }: AdListClientProps) {
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    let result = ads;

    if (filter !== "all") {
      result = result.filter((ad) => ad.status === filter);
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter(
        (ad) =>
          ad.product_name?.toLowerCase().includes(term) ||
          ad.generated_title?.toLowerCase().includes(term) ||
          ad.brand?.toLowerCase().includes(term) ||
          ad.model?.toLowerCase().includes(term),
      );
    }

    return result;
  }, [ads, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Meus anúncios
          </h1>
          <p className="mt-1 text-sm text-muted">
            {ads.length} anúncio{ads.length !== 1 ? "s" : ""} no total
          </p>
        </div>
        <Button asChild>
          <Link href="/app/anuncios/novo">
            <PlusCircle className="h-4 w-4" />
            Novo anúncio
          </Link>
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por produto, marca ou modelo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              filter === item.key
                ? "border-red-600 bg-red-950 text-red-300"
                : "border-border bg-card text-muted hover:border-border",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={ads.length === 0 ? "Nenhum anúncio ainda" : "Nenhum resultado"}
          description={
            ads.length === 0
              ? "Crie seu primeiro anúncio e receba preço sugerido em minutos."
              : "Tente outro filtro ou termo de busca."
          }
          action={
            ads.length === 0 ? (
              <Button asChild>
                <Link href="/app/anuncios/novo">
                  <PlusCircle className="h-4 w-4" />
                  Criar anúncio
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((ad) => (
            <AdCard
              key={ad.id}
              ad={ad}
              thumbnailUrl={thumbnails[ad.id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export { AdListClient };
export type { AdListClientProps };
