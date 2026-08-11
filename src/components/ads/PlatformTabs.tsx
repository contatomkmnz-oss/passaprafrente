"use client";

import { CopyButton } from "@/components/CopyButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface PlatformTabsProps {
  olxContent: string;
  marketplaceContent: string;
  whatsappContent: string;
  whatsappStatusContent?: string | null;
  className?: string;
}

function PlatformContent({
  label,
  content,
}: {
  label: string;
  content: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground/80">{label}</p>
        <CopyButton text={content} size="sm" variant="outline">
          Copiar
        </CopyButton>
      </div>
      <Textarea
        readOnly
        value={content}
        rows={10}
        className="resize-none bg-secondary text-sm"
      />
    </div>
  );
}

function PlatformTabs({
  olxContent,
  marketplaceContent,
  whatsappContent,
  whatsappStatusContent,
  className,
}: PlatformTabsProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle className="text-base">Versões por plataforma</CardTitle>
        <CardDescription>
          Textos otimizados para cada canal de venda
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="olx">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="olx">OLX</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          </TabsList>

          <TabsContent value="olx">
            <PlatformContent label="Anúncio OLX" content={olxContent} />
          </TabsContent>

          <TabsContent value="marketplace">
            <PlatformContent
              label="Anúncio Marketplace"
              content={marketplaceContent}
            />
          </TabsContent>

          <TabsContent value="whatsapp" className="space-y-6">
            <PlatformContent
              label="Mensagem WhatsApp"
              content={whatsappContent}
            />

            {whatsappStatusContent && (
              <div className="border-t border-zinc-100 pt-6">
                <PlatformContent
                  label="Status do WhatsApp"
                  content={whatsappStatusContent}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export { PlatformTabs };
export type { PlatformTabsProps };
