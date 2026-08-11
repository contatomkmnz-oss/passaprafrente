"use client";

import * as React from "react";
import imageCompression from "browser-image-compression";
import { Camera, CloudUpload, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  MAX_IMAGES,
} from "@/config/constants";
import { cn } from "@/lib/utils";

const ACCEPT_STRING = ACCEPTED_IMAGE_TYPES.join(",");
const COMPRESS_THRESHOLD_MB = 1;

interface ImageUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}

function ImageUploader({ files, onChange, disabled }: ImageUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cameraRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);

  const previews = React.useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  React.useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const processFiles = async (incoming: FileList | File[]) => {
    const selected = Array.from(incoming);
    const valid = selected.filter((file) =>
      ACCEPTED_IMAGE_TYPES.includes(
        file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
      ),
    );

    if (valid.length < selected.length) {
      toast.error("Use apenas JPG, PNG ou WebP.");
    }

    const remaining = MAX_IMAGES - files.length;
    if (remaining <= 0) {
      toast.error(`Máximo de ${MAX_IMAGES} fotos.`);
      return;
    }

    const toAdd = valid.slice(0, remaining);
    const processed: File[] = [];

    for (const file of toAdd) {
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        toast.error(`${file.name} excede ${MAX_IMAGE_SIZE_MB}MB.`);
        continue;
      }

      try {
        if (file.size > COMPRESS_THRESHOLD_MB * 1024 * 1024) {
          const compressed = await imageCompression(file, {
            maxSizeMB: COMPRESS_THRESHOLD_MB,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          });
          processed.push(compressed);
        } else {
          processed.push(file);
        }
      } catch {
        processed.push(file);
      }
    }

    if (processed.length > 0) {
      onChange([...files, ...processed]);
    }
  };

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    void processFiles(e.dataTransfer.files);
  };

  const canAdd = !disabled && files.length < MAX_IMAGES;

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "rounded-3xl border-2 border-dashed p-8 text-center transition-colors sm:p-10",
          dragOver
            ? "border-[#e60000] bg-red-950/30"
            : "border-red-800/70 bg-[#0d0d0d]",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e60000]/15 ring-1 ring-red-700/40">
          <CloudUpload className="h-7 w-7 text-[#e60000]" />
        </div>
        <p className="text-base font-semibold text-white">
          Adicione até {MAX_IMAGES} fotos do produto
        </p>
        <p className="mt-2 text-sm text-neutral-500">
          Formatos aceitos: JPG, PNG ou WebP • Máx. {MAX_IMAGE_SIZE_MB}MB cada
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            disabled={!canAdd}
            onClick={() => inputRef.current?.click()}
          >
            Selecionar fotos
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="border-white/15 bg-transparent text-white hover:bg-white/5"
            disabled={!canAdd}
            onClick={() => cameraRef.current?.click()}
          >
            <Camera className="h-4 w-4" />
            Usar câmera
          </Button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_STRING}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void processFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept={ACCEPT_STRING}
          capture="environment"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void processFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Fotos adicionadas</h3>
            <span className="text-xs font-medium text-neutral-500">
              {files.length}/{MAX_IMAGES}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}-${file.size}`}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-[#111]"
              >
                {previews[index] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previews[index]}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeFile(index)}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-90 transition hover:bg-[#e60000]"
                  aria-label="Remover foto"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {index + 1}
                </span>
              </div>
            ))}

            {files.length < MAX_IMAGES && (
              <button
                type="button"
                disabled={!canAdd}
                onClick={() => inputRef.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-[#0d0d0d] text-neutral-500 transition hover:border-red-700/50 hover:text-white"
              >
                <Plus className="h-6 w-6" />
                <span className="px-2 text-center text-xs font-medium">
                  Adicionar mais fotos
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export { ImageUploader };
export type { ImageUploaderProps };
