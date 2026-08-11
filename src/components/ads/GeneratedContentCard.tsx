"use client";

import * as React from "react";

import { CopyButton } from "@/components/CopyButton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface GeneratedContentCardProps {
  title: string;
  description: string;
  shortDescription?: string | null;
  sellingPoints?: string[] | null;
  keyFeatures?: string[] | null;
  editable?: boolean;
  onTitleChange?: (title: string) => void;
  onDescriptionChange?: (description: string) => void;
  className?: string;
}

function GeneratedContentCard({
  title,
  description,
  shortDescription,
  sellingPoints,
  keyFeatures,
  editable = false,
  onTitleChange,
  onDescriptionChange,
  className,
}: GeneratedContentCardProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle className="text-base">Conteúdo do anúncio</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground/80">Título</p>
            <CopyButton text={title} size="sm" variant="ghost" />
          </div>
          {editable && onTitleChange ? (
            <Input value={title} onChange={(e) => onTitleChange(e.target.value)} />
          ) : (
            <p className="rounded-xl bg-secondary p-3 text-sm font-medium text-foreground">
              {title}
            </p>
          )}
        </div>

        {shortDescription && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground/80">Resumo</p>
            <p className="text-sm text-muted">{shortDescription}</p>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground/80">Descrição</p>
            <CopyButton text={description} size="sm" variant="ghost" />
          </div>
          {editable && onDescriptionChange ? (
            <Textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              rows={8}
            />
          ) : (
            <div className="whitespace-pre-wrap rounded-xl bg-secondary p-3 text-sm leading-relaxed text-foreground/80">
              {description}
            </div>
          )}
        </div>

        {sellingPoints && sellingPoints.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground/80">Destaques</p>
            <ul className="space-y-1">
              {sellingPoints.map((point) => (
                <li key={point} className="text-sm text-muted">
                  · {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {keyFeatures && keyFeatures.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground/80">
              Características principais
            </p>
            <ul className="space-y-1">
              {keyFeatures.map((feature) => (
                <li key={feature} className="text-sm text-muted">
                  · {feature}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { GeneratedContentCard };
export type { GeneratedContentCardProps };
