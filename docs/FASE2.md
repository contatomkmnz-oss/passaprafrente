# Fase 2 - proximos passos

## Ja preparado (arquitetura)

- Webhook Kiwify: POST /api/webhooks/kiwify + pending_entitlements
- MarketPriceProvider interface + mock
- Feature flag photoEnhancement
- Feature flag googleAuth
- Feature flag saleSpeedModes
- Analytics adapter (setAnalyticsAdapter)

## Pendencias recomendadas

1. Configurar projeto Supabase e rodar supabase/migrations/001_initial_schema.sql
2. Criar bucket privado ad-images
3. Preencher URLs reais de checkout Kiwify
4. Ajustar parser do payload real da Kiwify em src/services/kiwify.ts
5. Desligar AI_MOCK_MODE e configurar AI_API_KEY
6. Integrar analytics (PostHog/GA) no adapter
7. Implementar melhoria de fotos
8. Fontes externas legais de preco de mercado