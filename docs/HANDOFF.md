# Northcrest Watches — Passagem (HANDOFF)

*Atualizado em 13/12/2026.*

## 1. Resumo executivo

Loja online de alta relojoaria em inglês e USD para **Northcrest Trading LLC** (Flórida, EUA), projeto do cliente **Dep. Cláudio Cunha**.

- **Repositório:** `https://github.com/dbltecnologia/Northcrest-Watches` (ramo `main`)
- **Pasta local:** `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/Northcrest-Watches`
- **Mapa geral do cliente (6 projetos):** `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/projetos-e-historico.md`
- **Stack:** Next.js `15.5.29` (App Router, SSR, standalone), React 19, TypeScript, Tailwind CSS v3, `pdf-lib`, `lucide-react`, `node:test`.
- **Demonstração no ar (Firebase App Hosting):**
  - Projeto Firebase: `dbltecnologia-de408`
  - Backend: `northcrest-watches` (região `us-east4`, runtime `nodejs22`)
  - URL pública: `https://northcrest-watches--dbltecnologia-de408.us-east4.hosted.app`
  - Painel admin: `https://northcrest-watches--dbltecnologia-de408.us-east4.hosted.app/admin/login`
  - E-mail admin: `admin@northcrestwatches.com`
  - Segredos no Secret Manager (`dbltecnologia-de408`): `northcrest-admin-password` e `northcrest-session-secret` (consultar via `firebase apphosting:secrets:access <nome> --project dbltecnologia-de408`; nunca versionar valores no git).

---

## 2. O que já foi entregue e validado

### Funcionalidades (Fase 1 + Etapas A, B e C + Revisão Independente)
- **Catálogo & Vitrine:** Rolex GMT-Master II "Batgirl" (Ref. `126710BLNR`, US$ 19.000, 4 fotos reais em `public/images/watches/batgirl/`).
- **Checkout & Reserva Exclusiva:** reserva atômica (fila serializada em `src/lib/store.ts`) impedindo venda dupla; expiração automática de reservas (48h Bank Wire, 24h cartão, estendida para 6 dias após autorização 3DS); seletor nativo dos 50 estados dos EUA + DC; campo de Resale Certificate.
- **Stripe (Captura Manual + 3DS):** implementado sem SDK em `src/lib/stripe.ts` + `src/components/stripe-card-step.tsx`; exige par de chaves (`isStripeCheckoutEnabled()`) para ativar cartão real (`CARD_STRIPE`), mantendo modo preview (`CARD_PREVIEW`) sem as chaves; webhook idempotente e monotônico em `/api/stripe/webhook` (impede regressão de pedidos `PAID`/`SHIPPED`/`REFUNDED`/`EXPIRED`).
- **Impostos (Sales Tax Flórida) & Exportação:** cálculo configurável por estado em `src/lib/tax.ts`, isenção para Resale Certificate e exportação CSV no admin (`/api/admin/reports/sales-csv`).
- **Documentação PDF (`pdf-lib`):** Pro Forma Invoice (reserva), Sales Invoice numerada (`INV-AAAA-NNNN`, quando `PAID`), Credit Note (`CN-AAAA-NNNN`, quando `REFUNDED`), links assinados por HMAC com validade de 7 dias (`/api/orders/[id]/invoice`).
- **E-mails (Resend):** 4 templates transacionais com anexo PDF em base64 e histórico no pedido (`src/lib/email.ts`); sem `RESEND_API_KEY` registra `skipped` sem falhar.
- **Segurança & Infra:** fail-fast em produção se faltarem credenciais reais (`src/instrumentation.ts`), rate-limit, honeypot, Cloudflare Turnstile opcional, uploads fora de `public/` servidos por `/api/uploads/[filename]` respeitando `NORTHCREST_DATA_DIR`, SEO (`sitemap.ts`, `robots.ts`, OpenGraph).
- **Testes automatizados (`tests/core.test.mjs`):** **9/9 passando** (concorrência, expiração de reserva, máquina de estados, limite de cartão, `saveSettings`, sales tax, assinatura de webhook, transições monotônicas e paridade de chaves Stripe).

### Design, Efeitos & Usabilidade (padrão Maison de Alta Relojoaria)
Inspirado em **A Collected Man, The 1916 Company (WatchBox), Wrist Aficionado, Bob's Watches, European Watch Company, Patek Philippe, Rolex e Audemars Piguet**:
- **Header Maison** (`src/components/site-header.tsx`): top assurance bar no desktop, logo centralizado com micro-rotação mecânica no `BrandMark`, barra de progresso dourada via CSS Scroll-Driven Animation, e `MobileMenu` via `createPortal` em tela cheia (`100dvh`) com `0px` de overflow.
- **Hero Slideshow Cinematográfico** (`src/components/hero-showcase.tsx`): crossfade entre os 4 ângulos reais com Ken Burns suave, parallax no scroll (`view(block)`), barra de progresso sincronizada (`01`–`04`), placa horológica `bg-obsidian/90`, swipe mobile e Pause/Play (WCAG 2.2.2).
- **Horology Marquee** (`src/components/horology-marquee.tsx`) + **Lookbook Carousel** (`src/components/editorial-carousel.tsx`): scroll-snap horizontal com escala de profundidade `view(inline)`.
- **Galeria com Lupa 2.2× + Lightbox 2×** (`src/components/watch-gallery.tsx`): lupa circular no hover desktop, proporção `4:5` mobile sem faixas laterais, lightbox tela cheia com zoom `2×` e miniaturas.
- **Coleção & 3D Tilt** (`src/components/collection-grid.tsx`, `src/components/tilt-watch-card.tsx`): cards `4:5` com micro-tilt 3D + reflexo de safira no desktop; busca e filtro por status ativados automaticamente quando há 2+ relógios.
- **PDP, Checkout, Concierge & Admin Login:** breadcrumb estruturado, ações rápidas **Copy Ref.** / **Share Piece** (`watch-quick-actions.tsx`), checklist *Included in This Acquisition*, cluster de 3 Trust Badges, acordeões nativos `<details>`, botão `BackToTop`, `loading.tsx` e `/admin/login` com toggle de senha.
- **Auditoria visual real (Playwright):** validada em `1440×900` (desktop), `390×844` (iPhone) e `360×800` (Android) com **`0px` de overflow horizontal** em todas as rotas.

---

## 3. Limitações conhecidas e pré-requisitos para produção real

1. **Armazenamento efêmero no Firebase App Hosting (CRÍTICO antes de vendas reais):**
   - `apphosting.yaml` usa `NORTHCREST_DATA_DIR=/tmp/northcrest-data` e `maxInstances: 1`.
   - Ideal para demonstração (tudo funciona ponta a ponta enquanto o container está ativo e volta limpo ao seed quando o container escala a zero).
   - **Para produção real em USD:** migrar persistência (`src/lib/store.ts`) para Firestore ou PostgreSQL + uploads para Cloud Storage, **OU** rodar em VPS dedicada com Docker (`docker-compose.yml`) + volume persistente e backup testado.
2. **Estorno de cartão capturado:** marcar `REFUNDED` no `/admin` não devolve o dinheiro na Stripe automaticamente; o estorno de cobrança já capturada é feito no painel da Stripe e o webhook sincroniza o pedido + Credit Note.
3. **Cartão não autorizado ao fechar aba:** se o comprador criar o pedido e fechar antes de autorizar o 3DS, a peça fica reservada por 24h até expirar sozinha (não há link de retomada).

---

## 4. Pendências que dependem do cliente (Dep. Cláudio Cunha) / Diego

- **Domínio `.com`** em nome da **Northcrest Trading LLC** (ex.: `northcrestwatches.com`).
- **Contatos oficiais da loja:** e-mail, telefone dos EUA, WhatsApp e Instagram (configuráveis direto em `/admin` → Settings).
- **Gateway / Conta bancária da LLC:** aprovação por escrito para venda de relógios de luxo com ticket de US$ 19.000+ (Stripe/outro + dados de Bank Wire).
- **Contador (CPA) na Flórida:** validar modelo da invoice PDF, alíquota de Florida Sales Tax, regras interestaduais e EIN.
- **Políticas comerciais:** prazo de reserva, política de devolução/inspeção e garantia.
- **Comercial (Diego):** orçamento de desenvolvimento, mensalidade e suporte (e confirmação dos R$ 2.000 combinados em 10/12).

---

## 5. Comandos úteis (respeitando limite de CPU/RAM do notebook)

Sempre rode comandos de build com baixa prioridade (`nice -n 15` ou pela fila `pesado`) e **nunca** execute builds ou Playwright em paralelo com outras tarefas pesadas:

```bash
# Testes + Typecheck (rápidos e leves)
npm run test && npm run typecheck

# Build local com baixa prioridade
nice -n 15 ionice -c 3 npm run build

# Deploy no Firebase App Hosting (somente com OK do Diego)
firebase deploy --only apphosting --project dbltecnologia-de408 --non-interactive
```

---

## 6. Próximos passos sugeridos

1. **Demonstração ao cliente (segunda 14/12):** abrir a URL do Firebase no celular e desktop, demonstrar Hero Slideshow, Lookbook, Lupa 2.2×, PDP, Checkout com reserva + Pro Forma PDF e gestão no `/admin`.
2. **Se aprovar ir para produção real:** decidir entre **Firestore + Cloud Storage no Firebase** (mantendo App Hosting) ou **VPS dedicada com Docker + HTTPS + volume persistente** (`docker-compose.yml`), configurar domínio, Resend, Turnstile, Stripe em modo live e contatos oficiais.
3. **Melhorias opcionais de painel `/admin`:** aplicar o mesmo acabamento visual da vitrine no `src/components/admin-dashboard.tsx` (atualmente funcional, visual mais utilitário).
