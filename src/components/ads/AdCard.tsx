import Link from "next/link";

import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Ad, AdStatus } from "@/types";

const STATUS_LABELS: Record<AdStatus, string> = {
  draft: "Rascunho",
  generated: "Gerado",
  sold: "Vendido",
};

const STATUS_CLASS: Record<AdStatus, string> = {
  draft: "bg-neutral-800 text-neutral-300",
  generated: "bg-[#e60000] text-white",
  sold: "bg-emerald-500/15 text-emerald-400",
};

interface AdCardProps {
  ad: Ad;
  thumbnailUrl?: string | null;
  className?: string;
}

function AdCard({ ad, thumbnailUrl, className }: AdCardProps) {
  const title = ad.generated_title ?? ad.product_name ?? "Anúncio sem título";
  const price =
    ad.status === "sold" && ad.sale_price
      ? ad.sale_price
      : ad.suggested_listing_price;

  return (
    <Link
      href={`/app/anuncios/${ad.id}`}
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-white/5 bg-[#111] p-3 transition-colors hover:border-red-600/30 hover:bg-[#151515]",
        className,
      )}
    >
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-neutral-900 sm:h-16 sm:w-16">
        {thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900 text-[10px] text-neutral-500">
            Sem foto
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          {price != null && (
            <span className="text-sm font-semibold text-red-400">
              {formatCurrency(Number(price))}
            </span>
          )}
          <span className="text-xs text-neutral-500">
            {formatDate(ad.created_at)}
          </span>
        </div>
      </div>

      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
          STATUS_CLASS[ad.status],
        )}
      >
        {STATUS_LABELS[ad.status]}
      </span>
    </Link>
  );
}

export { AdCard };
export type { AdCardProps };
