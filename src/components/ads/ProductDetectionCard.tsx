"use client";

import * as React from "react";
import { Check, Pencil, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ProductDetection } from "@/types";

interface ProductDetectionCardProps {
  detection: ProductDetection;
  onConfirm: (data: Pick<ProductDetection, "product_name" | "brand" | "model">) => void;
  onEdit?: () => void;
  className?: string;
}

function ProductDetectionCard({
  detection,
  onConfirm,
  onEdit,
  className,
}: ProductDetectionCardProps) {
  const [editing, setEditing] = React.useState(false);
  const [productName, setProductName] = React.useState(detection.product_name);
  const [brand, setBrand] = React.useState(detection.brand);
  const [model, setModel] = React.useState(detection.model);

  const confidencePercent = Math.round(detection.confidence * 100);

  const handleConfirm = () => {
    if (editing) {
      onConfirm({ product_name: productName, brand, model });
      return;
    }
    onConfirm({
      product_name: detection.product_name,
      brand: detection.brand,
      model: detection.model,
    });
  };

  const handleEdit = () => {
    setProductName(detection.product_name);
    setBrand(detection.brand);
    setModel(detection.model);
    setEditing(true);
    onEdit?.();
  };

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-950 ring-1 ring-red-900">
            <Sparkles className="h-5 w-5 text-red-500" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base">Produto identificado</CardTitle>
            <CardDescription>
              Confiança de {confidencePercent}% na identificação
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {editing ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="product_name">Nome do produto</Label>
              <Input
                id="product_name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="brand">Marca</Label>
              <Input
                id="brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="model">Modelo</Label>
              <Input
                id="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={handleConfirm}
              disabled={!productName.trim()}
            >
              <Check className="h-4 w-4" />
              Salvar e continuar
            </Button>
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-secondary p-4">
              <p className="text-lg font-semibold text-foreground">
                {detection.product_name}
              </p>
              {(detection.brand || detection.model) && (
                <p className="mt-1 text-sm text-muted">
                  {[detection.brand, detection.model].filter(Boolean).join(" · ")}
                </p>
              )}
              {detection.category && (
                <p className="mt-2 text-xs text-muted">
                  Categoria: {detection.category}
                </p>
              )}
              {detection.color && (
                <p className="text-xs text-muted">Cor: {detection.color}</p>
              )}
            </div>

            {detection.uncertainties.length > 0 && (
              <p className="text-xs text-amber-700">
                Incertezas: {detection.uncertainties.join(", ")}
              </p>
            )}

            <div className="flex gap-2">
              <Button type="button" className="flex-1" onClick={handleConfirm}>
                <Check className="h-4 w-4" />
                Sim, está certo
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleEdit}
              >
                <Pencil className="h-4 w-4" />
                Corrigir
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export { ProductDetectionCard };
export type { ProductDetectionCardProps };
