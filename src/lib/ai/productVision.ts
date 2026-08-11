import { productDetectionSchema } from "@/validations";
import type { ProductDetection } from "@/types";
import { isProhibitedProduct } from "@/lib/utils/prohibited";
import { createAIProvider, isAIMockMode } from "./provider";
import { PRODUCT_VISION_SYSTEM_PROMPT } from "./prompts/productVision";
import {
  getMockProductDetection,
  parseAIJsonResponse,
} from "./mock";

function buildProhibitedCheckText(detection: ProductDetection): string {
  return [
    detection.category,
    detection.product_name,
    detection.brand,
    detection.model,
    detection.color,
    detection.visible_condition,
    ...detection.visible_accessories,
    ...detection.visible_features,
    ...detection.uncertainties,
    detection.prohibited_reason ?? "",
  ].join(" ");
}

function applyProhibitedCheck(detection: ProductDetection): ProductDetection {
  if (detection.is_prohibited) {
    return detection;
  }

  const combinedText = buildProhibitedCheckText(detection);
  if (!isProhibitedProduct(combinedText)) {
    return detection;
  }

  return {
    ...detection,
    is_prohibited: true,
    prohibited_reason:
      detection.prohibited_reason ??
      "Produto identificado como proibido pela política da plataforma.",
  };
}

export async function analyzeProductImages(
  imageUrls: string[],
): Promise<ProductDetection> {
  if (isAIMockMode()) {
    return getMockProductDetection();
  }

  if (imageUrls.length === 0) {
    throw new Error("Nenhuma imagem fornecida para análise");
  }

  const provider = createAIProvider();

  const response = await provider.complete({
    messages: [
      { role: "system", content: PRODUCT_VISION_SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analise as fotos do produto e retorne o JSON com os campos solicitados.",
          },
          ...imageUrls.map((url) => ({
            type: "image_url" as const,
            image_url: { url },
          })),
        ],
      },
    ],
    responseFormat: "json",
    temperature: 0.2,
    maxTokens: 1500,
  });

  const parsed = parseAIJsonResponse(response, productDetectionSchema);
  if (!parsed) {
    return getMockProductDetection();
  }

  return applyProhibitedCheck(parsed);
}
