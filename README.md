# PassaPraFrente

SaaS para pessoas comuns venderem produtos usados com anúncios prontos, preço sugerido e respostas de negociação.

**Envie fotos → descubra quanto cobrar → copie o anúncio → venda.**

## Stack

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Lucide
- **Backend:** Next.js Route Handlers
- **Auth / DB / Storage:** Supabase (Auth, PostgreSQL, Storage)
- **IA:** Provider OpenAI-compatible (desacoplado) + modo mock
- **Pagamentos:** Kiwify (webhook preparado)

## Requisitos

- Node.js 20+
- Conta Supabase
- (Opcional) API key OpenAI-compatible

## Instalação

```bash
cd vende-facil
npm install
cp .env.example .env.local
```

Preencha as variáveis em `.env.local` e rode:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Variáveis de ambiente

Veja `.env.example`. Principais:

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role (somente server) |
| `AI_API_KEY` | Chave da API de IA |
| `AI_BASE_URL` | Base URL (padrão OpenAI) |
| `AI_MODEL` | Modelo (ex.: gpt-4o-mini) |
| `AI_MOCK_MODE` | `true` para respostas fictícias |
| `KIWIFY_WEBHOOK_SECRET` | Segredo do webhook |
| `NEXT_PUBLIC_KIWIFY_CHECKOUT_*` | URLs de checkout dos planos |
| `DEV_MODE` | Dados mock auxiliares |
| `APP_URL` / `NEXT_PUBLIC_APP_URL` | URL pública do app |

## Configurar Supabase

1. Crie um projeto no [Supabase](https://supabase.com).
2. Em **SQL Editor**, execute o arquivo:
   `supabase/migrations/001_initial_schema.sql`
3. Em **Storage**, crie o bucket privado `ad-images` (se a migration de policies falhar sem o bucket, crie o bucket primeiro e rode as policies de storage de novo).
4. Em **Authentication → Providers**, habilite Email.
5. Copie URL e keys para `.env.local`.

### O que a migration cria

- `profiles`, `ads`, `ad_images`, `ad_generations`
- `negotiation_messages`
- `user_credits`, `credit_transactions`
- `purchases`, `pending_entitlements`
- RLS por usuário
- Trigger de signup: perfil + 1 crédito de bônus + claim de entitlements pendentes por e-mail

## Mock mode (IA)

Sem gastar com API:

```env
AI_MOCK_MODE=true
```

O fluxo completo funciona com um exemplo realista de PlayStation 5 Slim.

## Fluxo principal

1. Landing `/`
2. Cadastro `/register` ou Login `/login`
3. Dashboard `/app`
4. Novo anúncio `/app/anuncios/novo` (fotos → identificação → perguntas → geração)
5. Resultado `/app/anuncios/[id]` (preço, copiar, plataformas, negociação)
6. Planos `/precos` → checkout Kiwify externo

## Créditos

- Criar anúncio = **1 crédito**
- Até **10** respostas de negociação por anúncio sem custo extra
- Novos usuários recebem **1 crédito** de boas-vindas
- Compra antes do cadastro: `pending_entitlements` por e-mail, aplicado no signup

## Webhook Kiwify

`POST /api/webhooks/kiwify`

- Idempotente por `external_transaction_id`
- Se o e-mail já tem conta → libera créditos
- Se não → grava entitlement pendente

Ajuste o parser do payload em `src/services/kiwify.ts` quando tiver o contrato real da Kiwify.

## Scripts

```bash
npm run dev       # desenvolvimento
npm run build     # build de produção
npm run start     # servidor de produção
npm run lint      # ESLint
npm run typecheck # TypeScript
npm run test      # Vitest
npm run format    # Prettier
```

## Estrutura

```
src/
  app/           # rotas (marketing, auth, app, api)
  components/    # UI + ads + layout + landing
  features/      # fluxos client (wizard, dashboard…)
  lib/
    ai/          # provider, visão, anúncio, preço, negociação
    supabase/    # clients + middleware
    credits/     # consumo idempotente
    analytics/   # adapter preparado
  services/      # ads, kiwify
  config/        # plans, constants, env
  types/
  validations/
supabase/migrations/
```

## Deploy

1. Subir no Vercel (ou similar).
2. Configurar variáveis de ambiente.
3. Aplicar migration no Supabase.
4. Apontar webhook Kiwify para `https://seu-dominio.com/api/webhooks/kiwify`.
5. Atualizar URLs de checkout em `plans` / env.

## Fase 2 (próximos passos)

- Webhook Kiwify com payload real e assinatura
- Fontes externas de preço (`MarketPriceProvider`)
- Melhoria de fotos (feature flag já existe)
- Analytics real (PostHog/GA)
- Auth Google
- Modos “Venda rápida” / “Maior lucro”

## Licença

Projeto privado — todos os direitos reservados.
