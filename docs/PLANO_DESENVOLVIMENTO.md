# Plano de Desenvolvimento — Northcrest Watches

*Cliente:* Northcrest Trading LLC (Flórida, EUA) · *Intermediação:* Cláudio Cunha  
*Base revisada:* commit `64e44a7` (Fase 1) · *Escrito em:* 12/12/2026  
*Marcos:* demonstração na segunda-feira **14/12/2026** · vitrine no ar "em breve" · vendas reais em **jan/fev 2027**

> Este documento é de planejamento. Nada do código foi alterado. Valores de taxas de terceiros são **estimativas de referência** e precisam ser conferidos na hora da contratação. Tudo que envolve *sales tax* depende do contador da LLC.

---

## Resumo em 5 linhas

1. A Fase 1 cobre o roteiro do cliente quase inteiro: vitrine em inglês/USD fiel à prévia, página do Batgirl, Contact Us com os 4 canais, checkout de reserva, invoice em PDF e painel admin.
2. **Ela serve para demonstração, mas ainda não para ficar aberta ao público.** Há quatro bloqueios: senha/segredo padrão no código, invoice com dados do comprador acessível sem login, qualquer visitante pode reservar a peça para sempre (sem expiração) e o upload de fotos pode não aparecer no Docker de produção.
3. Para a segunda-feira bastam ajustes pequenos (fotos que faltam, esconder o link "Admin", invoice marcada como *pro forma*, título/imagem de compartilhamento).
4. Para vender US$ 19.000 com segurança, a recomendação é **wire transfer como meio principal** e **cartão com captura manual + revisão humana** como opção, banco de dados de verdade (SQLite ou PostgreSQL) e e-mails pela Resend.
5. Pendências do cliente continuam travando o "ir ao ar": domínio, os 4 contatos oficiais, gateway/banco da LLC, VPS e o aval do contador.

---

## 1. Revisão crítica da Fase 1 (`64e44a7`)

### 1.1 O que já está pronto e fiel ao roteiro

| Requisito do briefing | Onde está | Situação |
|---|---|---|
| Vitrine em inglês, USD, tema escuro/dourado, serifada | `src/app/page.tsx`, `src/app/globals.css`, `tailwind.config.ts` | Pronto, segue a prévia (`docs/referencia/Northcrest-Watches-previa.html`) |
| Batgirl cadastrado com todos os dados (ref. 126710BLNR, 40 mm Oystersteel, bezel, Jubilee, card July 28 2025, box/card/hang tag, US$ 19.000) | `src/lib/store.ts:36-77` (seed) | Pronto |
| Página do produto com galeria, specs, status *Available/Reserved/Sold*, **Buy Now** e **Contact Us** | `src/app/watches/[slug]/page.tsx`, `src/components/watch-gallery.tsx` | Pronto |
| WhatsApp com mensagem pronta citando modelo e referência | `src/lib/format.ts:18-28` | Pronto (aparece quando o número for cadastrado) |
| Contact Us + 4 canais no rodapé (mailto, tel, WhatsApp, Instagram) + formulário | `src/app/contact/page.tsx`, `src/components/site-footer.tsx`, `src/components/contact-form.tsx`, `src/app/api/inquiries/route.ts` | Pronto, mostra "Pending setup" enquanto o cliente não manda os contatos |
| Painel admin: cadastrar/editar relógio, upload de foto, preço, status, destaque | `src/components/admin-dashboard.tsx`, `src/app/api/admin/watches/*`, `src/app/api/admin/upload/route.ts` | Pronto |
| Pedidos com os 5 status do briefing, rastreio, download da invoice | `src/app/api/admin/orders/route.ts`, `src/lib/store.ts:288-342` | Pronto |
| Reserva de estoque no checkout (AVAILABLE → RESERVED) e baixa (SOLD) ao marcar pago | `src/lib/store.ts:212-281`, `:324-337` | Pronto para **um** contêiner (fila em memória) |
| Invoice PDF em nome da Northcrest Trading LLC, numeração sequencial, comprador, item, frete, imposto, total | `src/lib/invoice-pdf.ts`, `src/app/api/orders/[id]/invoice/route.ts` | Pronto como modelo prévio |
| Configurações: contatos, endereço da LLC, frete segurado, alíquota de *sales tax*, texto do wire | `src/app/api/admin/settings/route.ts` | Pronto |
| Docker para VPS | `Dockerfile`, `docker-compose.yml`, `next.config.ts` (`output: "standalone"`) | Pronto, falta endurecer (ver 1.2.8) |

### 1.2 Pontos críticos a corrigir antes de abrir ao público

Classificação: **🔴 bloqueia ir ao ar** · **🟠 corrigir na publicação** · **🟡 melhoria**.

#### 1.2.1 Autenticação e proteção de rotas

- 🔴 **Credenciais padrão no código.** `src/lib/auth.ts:8` usa o segredo `"northcrest-local-dev-secret-change-me"` e `src/lib/auth.ts:13-14` usa `admin@northcrestwatches.com` / `northcrest2026` quando o `.env` não define as variáveis. A senha padrão está escrita no `README.md`. Se o `.env` da VPS faltar ou tiver erro de nome, o painel abre com a senha pública e qualquer um pode forjar o cookie de sessão. **Correção:** em produção, o servidor não deve subir sem `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET` (mínimo 32 caracteres); tirar a senha do README.
- 🔴 **Login sem limite de tentativas** (`src/app/api/admin/login/route.ts:15`) e comparação de senha em texto puro, não em tempo constante. **Correção:** senha guardada como hash (bcrypt/argon2) no `.env`, limite de tentativas por IP (ex.: 5 por 15 min) e, de preferência, 2FA por e-mail ou TOTP antes de receber pedidos reais.
- 🟠 **Link "Admin" público** no cabeçalho (`src/components/site-header.tsx:21-26`) e no rodapé (`src/components/site-footer.tsx:116`). Para uma loja de luxo, isso passa amadorismo e convida tentativa de invasão. **Correção:** remover; o dono acessa por `/admin` direto.
- 🟡 Não existe `src/middleware.ts`; cada rota chama `getAdminSession()` por conta própria. Hoje todas as rotas `/api/admin/*` conferem a sessão (revisado uma a uma), mas um middleware no `/admin` e `/api/admin` evita esquecer em rotas novas.
- 🟡 Sessão de 12 h sem como revogar (`src/lib/auth.ts:5`). Trocar o `ADMIN_SESSION_SECRET` derruba todas; aceitável para um usuário só.

#### 1.2.2 Segurança de `/api/orders/[id]/invoice`

- 🔴 `src/app/api/orders/[id]/invoice/route.ts:9-15` entrega o PDF para **qualquer pessoa** que tenha o ID do pedido, sem login e sem conferir dono. O PDF traz nome, e-mail, telefone e endereço completo do comprador de um relógio de US$ 19 mil — exatamente o tipo de dado que interessa a golpistas e ladrões. O ID (`ord-` + 12 caracteres hex, `src/lib/store.ts:246`) não é fácil de adivinhar, mas o link vai parar em histórico do navegador, prints e encaminhamentos.
- 🔴 A invoice sai **antes do pagamento**, com o título "Invoice" e número fiscal (`src/lib/store.ts:229-230`). O número é consumido na reserva, então cada reserva abandonada deixa um buraco na sequência — o contador provavelmente vai pedir sequência sem buracos só para vendas efetivadas.
- **Correção recomendada:**
  1. Separar **número do pedido** (`NC-ORD-…`, na reserva) de **número da invoice** (`NC-2027-0001`, só quando o status vira *Paid*).
  2. Antes do pagamento, gerar um documento **"Pro Forma / Order Confirmation"**, sem valor fiscal.
  3. Download público só com **token assinado e com validade** (ex.: link de 7 dias enviado por e-mail); no painel, download pela sessão de admin.
  4. A tela de confirmação do checkout continua oferecendo o PDF, mas pelo link assinado.

#### 1.2.3 Reserva de estoque e concorrência

- 🔴 **A reserva nunca expira.** `src/lib/store.ts:273-275` muda a peça para *RESERVED* e ela só volta se o admin mexer. Qualquer visitante (ou um robô) preenche o checkout com dados falsos e tira o Batgirl da vitrine; com 10 relógios, 10 envios esvaziam a loja. A rota `src/app/api/orders/route.ts` não tem limite por IP nem captcha. **Correção:** reserva com prazo (sugestão: 30 min para cartão, 48–72 h para wire, configurável), liberação automática, limite de pedidos por IP/e-mail e Cloudflare Turnstile no checkout e no formulário de contato.
- 🟠 **O admin pode desfazer a trava sem querer.** `src/app/api/admin/watches/[id]/route.ts:20` aceita trocar a peça para *Available* mesmo com pedido aberto, e a próxima pessoa consegue reservar → dois compradores para o mesmo relógio. **Correção:** bloquear ou pedir confirmação quando houver pedido em *Awaiting Payment/Under Review*.
- 🟠 **Status sem regras de transição.** `src/lib/store.ts:304-337` deixa ir de *Awaiting Payment* direto para *Shipped*, e isso já marca a peça como *Sold* e registra o valor como recebido (`:306-311`) sem nenhum pagamento. **Correção:** máquina de estados (Awaiting Payment → Under Review → Paid → Shipped; Refunded a partir de Paid/Shipped; Cancelled para reserva vencida) com registro de quem mudou e quando.
- 🟠 A fila de escrita (`src/lib/store.ts:84-94`) só funciona com **um processo**. Com dois contêineres, ou com o `next dev` e o Docker apontando para a mesma pasta, a trava some. Resolve-se na migração para banco (seção 2.2).
- 🔴 **Risco de perda total dos dados.** `src/lib/store.ts:96-105`: se a leitura do `store.json` falhar por **qualquer** motivo (JSON corrompido, permissão errada no volume), o código regrava o arquivo com os dados iniciais e apaga pedidos, contatos e relógios cadastrados, sem avisar. **Correção imediata:** só criar o seed quando o arquivo não existir (`ENOENT`); em outro erro, falhar e registrar no log. Junto disso, backup diário (seção 2.2).

#### 1.2.4 Checkout em modo demonstração

- 🟠 O cartão "Preview" (`src/components/checkout-client.tsx:365-382`) cria um pedido real *Under Review* e reserva a peça sem cobrar nada. Para demo é ótimo; aberto ao público, gera reservas falsas.
- 🟠 Existe a configuração `checkoutMode: "WIRE_ONLY"` (`src/lib/types.ts:92`, `src/lib/store.ts:32`), mas **nenhuma tela usa e a API de configurações não deixa mudar** (`src/app/api/admin/settings/route.ts:25-47`). **Correção:** ligar essa chave para a vitrine pública ficar em "Request to Purchase / Wire" até o gateway entrar.
- 🟡 Estado (`State`) e país são texto livre (`src/components/checkout-client.tsx:312-354`). Para calcular *sales tax* por estado é preciso lista fixa de estados dos EUA e validação de ZIP.

#### 1.2.5 Upload de fotos em produção

- 🔴 **Provável falha no Docker.** `src/app/api/admin/upload/route.ts:40-47` grava em `public/uploads` em tempo de execução. A documentação do Next.js diz que **só o que estava em `public/` na hora do build é servido**; arquivos novos podem voltar 404 no servidor `standalone`. É preciso provar no contêiner antes da publicação. **Correção recomendada:** servir `/uploads/*` direto pelo proxy (Caddy/Nginx lendo o volume) ou por uma rota própria (`/api/media/[file]`), e futuramente armazenamento de objetos (Cloudflare R2/S3).
- 🟠 O tipo do arquivo vem do navegador (`file.type`, `:25`), sem conferir o conteúdo. Como só o admin envia, o risco é baixo; ainda assim, reprocessar com `sharp` (gera WebP em 3 tamanhos, remove metadados/GPS da foto) resolve validação e performance de uma vez.
- 🟠 **Faltam 2 fotos do Batgirl.** O briefing fala em 6 imagens WebP na prévia (o HTML tem 6 blocos base64), mas só 4 foram extraídas (`public/images/watches/batgirl/batgirl-1..4.webp`, `src/lib/store.ts:57-74`). Conferir se as outras duas são repetidas ou se faltam na galeria.
- 🟠 Relógio sem foto mostra a foto do Batgirl (`src/components/watch-gallery.tsx:16`) — um relógio novo apareceria com a imagem de outro. **Correção:** imagem neutra ("Photos coming soon").
- 🟡 Foto apagada do relógio continua no disco; sem limpeza. Admin não reordena fotos (a primeira é a capa).

#### 1.2.6 UX mobile

Pontos para conferir num celular real (iPhone Safari e Android Chrome) antes da demo:
- 🟠 Cabeçalho (`src/components/site-header.tsx:6-27`) com 3 itens e `flex-wrap`: em 360–375 px tende a quebrar em duas linhas e ocupar muito do topo fixo. Sugestão: logo + "Contact" e menu simples.
- 🟠 Botões *Buy Now* / *Contact Us* ficam abaixo da galeria quadrada; no celular o cliente rola bastante até achar o preço e o botão. Sugestão: barra fixa no rodapé da tela com preço + Buy Now na página do relógio.
- 🟡 Galeria sem gesto de deslizar e sem ampliar (zoom) — para relógio de luxo, ampliar a foto do mostrador e do cartão vende.
- 🟡 Fotos servidas no tamanho original para todos (`next.config.ts:5`, `images.unoptimized: true`, `<img>` sem `srcset`). Os WebP atuais são leves, mas uploads de 8 MB do celular do dono não serão.
- 🟡 Checkout longo em uma coluna: agrupar em "Contact", "Shipping", "Payment", com o resumo do pedido fixo no topo no celular.

#### 1.2.7 SEO e compartilhamento (OpenGraph)

- 🟠 Só há o título global em `src/app/layout.tsx:4-8`. Falta `generateMetadata` em `src/app/watches/[slug]/page.tsx` (título "Rolex GMT-Master II Batgirl 126710BLNR | Northcrest Watches", descrição, **imagem OpenGraph** com a foto do relógio). Hoje, quando o link do Batgirl é mandado no WhatsApp/Instagram, a prévia sai sem foto — e é por aí que esse cliente vai vender.
- 🟠 Falta `metadataBase` (usar `NEXT_PUBLIC_SITE_URL`), `robots.txt`, `sitemap.xml`, favicon/ícone, e `noindex` em `/admin` e `/checkout`.
- 🟡 Dados estruturados `Product` (JSON-LD) com preço, moeda e disponibilidade no produto.
- 🟡 Aviso legal no rodapé: "Northcrest Trading LLC is an independent dealer and is not affiliated with Rolex SA." — padrão em revendas independentes e protege contra reclamação de marca.

#### 1.2.8 Estados de erro e operação

- 🟠 Não existem `src/app/not-found.tsx` nem `src/app/error.tsx`: slug errado ou falha cai na página padrão do Next, fora do visual da loja.
- 🟠 `src/app/api/orders/route.ts:55-57` devolve **409 para qualquer erro**, inclusive falha de disco, e repassa a mensagem interna ao comprador. Separar "peça indisponível" (409) de erro interno (500 com mensagem genérica + log).
- 🟡 `src/app/api/admin/settings/route.ts:19` lê o JSON sem `try/catch` (corpo inválido → erro 500 sem mensagem).
- 🟡 Nenhum aviso ao dono quando chega pedido ou mensagem de contato — ele só sabe se abrir o painel. Resolver com a Resend (seção 2.3) já na Etapa B.
- 🟡 Nomes com caracteres fora do padrão WinAnsi (ex.: chinês, emoji) quebram o PDF, porque `src/lib/invoice-pdf.ts:42-45` usa as fontes padrão do PDF. Embutir uma fonte TTF resolve.
- 🟠 Docker: `docker-compose.yml` publica `3010:3010` em todas as interfaces (o site fica acessível por IP sem HTTPS, contornando o proxy); o contêiner roda como `root` (`Dockerfile`) e não tem `healthcheck`. **Correção:** `127.0.0.1:3010:3010`, usuário `node`, healthcheck e rotação de log.
- 🟡 `src/components/admin-dashboard.tsx` tem ~46 KB num arquivo só. Não é defeito, mas dividir por aba (Relógios, Pedidos, Contatos, Configurações) facilita a Fase 2.
- 🟡 Não há testes automatizados. Pelo menos a reserva (duas compras simultâneas → só uma passa) e o cálculo de imposto precisam de teste antes das vendas reais.

---

## 2. Arquitetura da Fase 2 — vendas reais nos EUA (US$ 19.000+)

### 2.1 Pagamentos de alto valor

**O problema:** cartão de crédito em US$ 19.000 é o cenário preferido de fraude com cartão roubado e de *chargeback* ("não reconheço a compra" semanas depois de o relógio ter sido entregue). Relógio de luxo é revendável em minutos; o lojista perde a peça e o dinheiro. Por isso a estratégia é **wire como caminho principal, cartão como opção controlada**.

**Recomendação:**

| Meio | Como funciona | Quando liberar o envio | Observações |
|---|---|---|---|
| **Wire transfer (Fedwire) direto na conta da LLC** | Comprador recebe as instruções bancárias (por e-mail, após revisão do pedido) e envia | Quando o dinheiro **cair e estiver disponível** na conta | Irreversível na prática; é o padrão do mercado de relógios. Admin confirma manualmente no painel (ou por conciliação futura) |
| **ACH** (Stripe `us_bank_account` ou transferência bancária) | Débito/crédito em conta, liquida em ~4 dias úteis | Após liquidação **e** prazo de segurança | Débito ACH de pessoa física pode ser contestado como "não autorizado" por até 60 dias — tratar como risco médio |
| **Cartão (Stripe)** | `PaymentIntent` com `capture_method: manual` + 3D Secure 2 obrigatório + Stripe Radar | Só depois da **revisão manual** e da captura | Autorização retida vale ~7 dias: revisar e capturar dentro disso. 3DS transfere a responsabilidade por fraude ao banco emissor, mas **não** protege contra "produto não recebido/diferente" |
| Alternativa: **Escrow.com** | Dinheiro fica com o escrow até o comprador confirmar o recebimento | Quando o escrow libera | Muito usado em relógios entre partes que não se conhecem; dá confiança ao comprador americano. Avaliar como terceira opção |

**Fluxo com revisão manual (cartão):**
1. Checkout → cria pedido + reserva com prazo → Stripe autoriza com 3DS (dinheiro bloqueado, não cobrado).
2. Pedido entra em **Under Review**. Painel mostra: resultado do 3DS, risco do Radar, CVC/AVS conferem?, nome do cartão = nome do comprador?, endereço de cobrança = entrega?, e-mail/telefone, IP e país.
3. Regras sugeridas para revisão: endereço de entrega diferente do de cobrança, envio para *freight forwarder*, e-mail recém-criado, pressa incomum ("envio hoje"), cartão estrangeiro. Em caso de dúvida: pedir documento com foto (Stripe Identity) e/ou ligação de confirmação.
4. Aprovado → captura → **Paid** → invoice oficial emitida e enviada.
5. Envio segurado com **assinatura obrigatória** do titular (FedEx/UPS com seguro de valor declarado ou seguradora especializada como Parcelpro/Shipsurance — cotar), foto da peça embalada e do lacre. Isso é a prova em caso de disputa.
6. Recusado → cancela a autorização → peça volta a *Available*.

**Limite de ticket por meio de pagamento:** configuração no painel, por exemplo: cartão até US$ X (definido com o dono, ex.: US$ 10.000); acima disso, só wire/escrow. O checkout mostra só os meios permitidos para aquele valor.

**Confirmar com o provedor antes de integrar (pendência nº 3 do briefing):**
- Aceita a categoria "relógios de luxo usados/pré-owned"? (Stripe aceita joalheria/relógios em geral, mas pode pedir documentação e aplicar **reserva de saldo** ou atraso nos repasses em conta nova com ticket alto.)
- Existe limite por transação na conta nova? Repasse em quantos dias?
- Taxas e custo por disputa.

Pedir isso **por escrito** ao suporte do provedor, com o volume previsto (ex.: "2–5 vendas/mês, ticket de US$ 10–30 mil"). Conta em nome da LLC, com EIN e conta bancária da LLC.

**Técnico:** webhooks do Stripe (`payment_intent.amount_capturable_updated`, `payment_intent.succeeded`, `charge.dispute.created`) com assinatura conferida (`STRIPE_WEBHOOK_SECRET`) e idempotência; nunca marcar *Paid* pelo navegador, só pelo webhook ou pelo admin.

### 2.2 Banco de dados e mídia

**Recomendação: SQLite com Prisma** (ou Drizzle) em volume na VPS. Para uma loja com dezenas de relógios e poucos pedidos por mês, SQLite é mais simples de operar, fazer backup e restaurar do que PostgreSQL, e tem transações de verdade. Se a DBL já opera PostgreSQL na mesma VPS e prefere padronizar, Prisma permite trocar sem reescrever. O que importa é a **transação**, não o motor.

**Tabelas:** `watches`, `watch_images` (com ordem), `orders`, `order_events` (histórico de status: quem, quando, de/para), `payments` (provedor, ID externo, valor, estado), `invoices` (número, data, PDF guardado, versão), `inquiries`, `settings`, `tax_rules`, `email_log`, `admin_users`.

**Reserva sem venda dupla:**
```sql
UPDATE watches SET status='RESERVED', reserved_until=?, reserved_order_id=?
WHERE id=? AND status='AVAILABLE';
-- 0 linhas afetadas = outra pessoa reservou primeiro
```
Dentro da mesma transação que cria o pedido. Uma tarefa a cada minuto libera reservas vencidas (pedido vira *Cancelled — reservation expired*, peça volta a *Available*).

**Migração do `data/store.json`:** script único que lê o JSON e insere no banco, conferindo contagens (relógios, pedidos, contatos) e preservando `lastInvoiceSeq`. Rodar primeiro numa cópia, depois na VPS com o site em manutenção por alguns minutos.

**Backup:** diário (SQLite `.backup` ou `pg_dump`) + pasta de fotos, criptografado e enviado para fora da VPS (Backblaze B2 / Cloudflare R2 / S3 via `restic`), retenção de 30 dias, e **teste de restauração mensal**. As invoices emitidas são documento fiscal: guardar o PDF gerado (não regenerar) por pelo menos o prazo que o contador indicar.

**Imagens:** upload → `sharp` gera WebP em 3 larguras (ex.: 480, 960, 1600) e remove metadados → gravadas no volume `media/` → servidas pelo proxy com cache longo. Galeria com `srcset`. Futuro opcional: Cloudflare R2 + CDN.

### 2.3 E-mails transacionais (Resend)

- Domínio próprio verificado na Resend (SPF, DKIM e DMARC no DNS do domínio `.com`), remetente `orders@<domínio>`; respostas para o e-mail oficial da loja.
- E-mails ao **comprador** (inglês, visual da marca):
  1. *Order received / Reservation confirmed* — resumo, prazo da reserva e, no wire, as instruções bancárias.
  2. *Payment confirmed* — com a **invoice oficial em PDF anexada** + link assinado para baixar de novo.
  3. *Your watch has shipped* — transportadora, **código de rastreamento** com link, lembrete de assinatura na entrega.
  4. *Reservation expired* / *Order cancelled* / *Refund issued*.
- E-mails ao **dono**: novo pedido, pagamento confirmado, nova mensagem do Contact Us, disputa aberta no Stripe.
- Painel: histórico de e-mails por pedido (`email_log`) e botão **"Reenviar invoice"**.
- Envio disparado pelos eventos do pedido (não pela tela), com nova tentativa se a Resend falhar.
- Antes de ir ao ar: cuidado contra golpe de troca de dados bancários (comum em wire de alto valor) — o e-mail deve dizer "nunca mudamos nossos dados bancários por e-mail; confirme por telefone no número do site".

### 2.4 Invoice e Florida Sales Tax

> **Tudo abaixo é proposta para validar com o contador (CPA) da LLC.** Não ativar vendas reais antes do "ok" dele por escrito.

**Regras que o sistema precisa suportar (configuráveis no painel):**
- **Entrega na Flórida:** alíquota estadual (6% hoje) **+ sobretaxa do condado** (*discretionary sales surtax*), que varia por condado e, pelo que a legislação da Flórida prevê, incide só sobre os primeiros US$ 5.000 de um item único. O condado sai do ZIP/endereço de entrega. Tabela de condados editável no painel (ou consulta a serviço tipo Stripe Tax / TaxJar, se o contador preferir).
- **Retirada em mãos na Flórida:** mesma regra, pelo condado da loja.
- **Entrega para outro estado:** em geral sem *sales tax* da Flórida; o comprador fica responsável pelo *use tax* do estado dele. A LLC só passa a recolher em outro estado se atingir o limite de *economic nexus* daquele estado (muitos usam US$ 100 mil em vendas/ano) — com ticket de US$ 19 mil, **5–6 vendas para o mesmo estado** podem chegar lá. O painel deve mostrar o total vendido por estado no ano.
- **Revenda (dealer para dealer):** isenção com certificado de revenda (*Annual Resale Certificate*) — campo para registrar o número e anexar o certificado.
- **Frete:** tributável ou não conforme a forma de cobrança — chave no painel para o contador decidir.
- **Exportação** (envio internacional): sem *sales tax*; documentação de exportação.

**Campos da invoice oficial:** razão social, endereço e **EIN/Florida Sales Tax Registration Number** da LLC; número sequencial **só de vendas pagas**; data de emissão e data do pagamento; comprador (nome, e-mail, telefone, endereço de cobrança e de entrega); item com marca, modelo, referência, **número de série** (campo interno, mostrar parcial, ex.: `****1234`, se o contador pedir), condição e acessórios; subtotal, frete, seguro, imposto **separado por estado/condado**, total, valor pago, meio de pagamento e ID da transação; termos (garantia, devolução, "independent dealer, not affiliated with Rolex"); assinatura/rodapé da LLC.

**Regras do documento:** *Pro Forma* antes do pagamento; *Invoice* só em *Paid*; PDF gerado uma vez e guardado (nunca recalculado depois); estorno gera *Credit Note* com número próprio. Modelo final aprovado pelo contador — mandar 2 PDFs de exemplo (venda na Flórida e venda para Nova York).

Pergunta extra para o contador/advogado: se a LLC vai **comprar** relógios de particulares na Flórida para revender, verificar se precisa de registro de *secondhand dealer* (Florida Statutes, cap. 538). Não afeta o site, mas afeta a operação.

### 2.5 Infraestrutura e propriedade da LLC

**Deploy na VPS:**
- Docker Compose com: app Next.js (usuário não-root, healthcheck, só em `127.0.0.1`), **Caddy** como proxy reverso com HTTPS automático (Let's Encrypt), redirecionamento `www` → raiz, cabeçalhos de segurança (HSTS, CSP básica, `X-Frame-Options`), servindo `/media` direto do volume.
- Volumes: `data/` (banco), `media/` (fotos), `invoices/` (PDFs emitidos).
- Firewall: só 22 (SSH com chave), 80 e 443. Atualizações automáticas de segurança.
- Deploy: `git pull` + `docker compose up -d --build` por script, com *tag* de versão, ou imagem construída no GitHub Actions. Ambiente de homologação em subdomínio (`staging.<domínio>`) com Stripe em modo teste.

**Monitoramento:**
- Uptime externo a cada 1–5 min no `/` e numa rota `/api/health` (UptimeRobot ou Uptime Kuma), alerta por e-mail/WhatsApp para a DBL.
- Erros da aplicação: Sentry (plano grátis basta) ou logs centralizados.
- Alerta de backup que falhou e de disco acima de 80%.
- Validade do certificado HTTPS (o Caddy renova; o monitor confirma).

**Checklist de propriedade (tudo em nome da Northcrest Trading LLC):**
- [ ] Domínio `.com` registrado na conta da LLC (registrador com 2FA; Cloudflare Registrar ou Namecheap), DBL com acesso delegado ao DNS.
- [ ] Conta da VPS no cartão/nome da LLC (DBL como usuário técnico) — ou contrato de hospedagem gerenciada pela DBL com cláusula de entrega dos dados.
- [ ] Conta Stripe (e/ou banco do wire) aberta pela LLC, com EIN; DBL só como "Developer" com permissão restrita.
- [ ] Conta Resend em nome da LLC (ou da DBL com domínio da LLC — definir).
- [ ] Repositório GitHub: transferir para organização da LLC ao final, ou contrato garantindo cessão do código e acesso de leitura.
- [ ] E-mail oficial da loja (Google Workspace ou similar) na conta da LLC.
- [ ] Instagram e WhatsApp Business no nome/número da LLC.
- [ ] Documento de entrega: lista de contas, onde estão as senhas (gerenciador de senhas compartilhado, ex.: Bitwarden), como restaurar backup, como trocar a senha do admin.
- [ ] Senha do painel definida pelo próprio dono na entrega.

---

## 3. Roadmap priorizado

Cada item abaixo foi escrito para virar um arquivo `_tarefas/NN.md` (objetivo, arquivos, critério de pronto, como testar). Estimativas em dias de desenvolvimento, sem contar espera do cliente.

### Etapa A — Ajustes rápidos para a demonstração (até segunda, 14/12)

Objetivo: mostrar evolução visível no celular sem mexer em nada arriscado. **~1 dia.**

| Tarefa | O que fazer | Arquivos | Pronto quando |
|---|---|---|---|
| **02 — Fotos e galeria** | Extrair as 2 fotos que faltam da prévia (se não forem repetidas) e incluir no seed; trocar o fallback do Batgirl por imagem neutra | `public/images/watches/batgirl/`, `src/lib/store.ts:57-74`, `src/components/watch-gallery.tsx:16` | Galeria do Batgirl com 6 fotos; relógio sem foto mostra "Photos coming soon" |
| **03 — Compartilhamento e título** | `generateMetadata` na página do relógio com foto OG; `metadataBase`; favicon; `noindex` no admin/checkout | `src/app/watches/[slug]/page.tsx`, `src/app/layout.tsx`, `src/app/admin/*`, `src/app/checkout/*` | Link do Batgirl colado no WhatsApp mostra foto, nome e preço |
| **04 — Cara de loja pronta** | Remover link "Admin" do cabeçalho/rodapé; `not-found.tsx` e `error.tsx` no visual da loja; aviso "independent dealer"; cabeçalho enxuto no celular; barra fixa "preço + Buy Now" no celular | `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/watches/[slug]/page.tsx` | Conferido em 375 px e 414 px sem quebra |
| **05 — Invoice pro forma na demo** | PDF antes do pagamento com título "Pro Forma / Order Confirmation"; vira "Invoice" quando *Paid* | `src/lib/invoice-pdf.ts` | Pedido de demo gera pro forma; ao marcar *Paid* no painel, gera invoice |

Roteiro sugerido da demo: abrir o link do Batgirl no WhatsApp → página → Buy Now → checkout (cartão demo) → confirmação + PDF → painel no celular: pedido aparece, peça *Reserved* → marcar *Paid* → peça *Sold* na vitrine → invoice → marcar *Shipped* com rastreio. Usar dados fictícios e **resetar o `store.json` depois** (o pedido de demo reserva a peça).

### Etapa B — Publicação da vitrine + painel no domínio oficial

Objetivo: site no ar, seguro, aceitando contato e pedido de compra **sem cobrança online** (modo "Request to Purchase / Wire"). **~4–6 dias.** Depende de: domínio, VPS, 4 contatos oficiais.

| Tarefa | O que fazer | Pronto quando |
|---|---|---|
| **06 — Endurecer autenticação** | Falhar o boot sem `ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET`; senha em hash; limite de tentativas; middleware em `/admin` e `/api/admin`; tirar senha do README | Sem `.env`, o contêiner não sobe; 6ª tentativa errada em 15 min é bloqueada |
| **07 — Proteger a invoice** | Separar nº do pedido e nº da invoice; link assinado com validade; download do painel só com sessão | Abrir `/api/orders/<id>/invoice` sem token → 401/404 |
| **08 — Reserva com prazo e regras de status** | `reservedUntil`, liberação automática, máquina de estados, bloqueio de "Available" com pedido aberto, histórico de status | Reserva vencida volta a *Available* sozinha; *Shipped* sem *Paid* é recusado |
| **09 — Proteção anti-abuso** | Turnstile + limite por IP em `/api/orders` e `/api/inquiries`; ligar `checkoutMode: WIRE_ONLY` na tela e no painel | Robô não consegue reservar; vitrine pública sem a opção "cartão demo" |
| **10 — Dados seguros** | Corrigir o reseed silencioso (`src/lib/store.ts:96-105`); backup diário externo do `data/` e das fotos; teste de restauração | Arquivo corrompido não apaga nada; restauração testada e documentada |
| **11 — Fotos em produção** | Uploads servidos pelo proxy ou rota própria; `sharp` com 3 tamanhos | Foto enviada pelo celular do dono aparece no site em produção |
| **12 — Avisos por e-mail (Resend, básico)** | Domínio verificado; aviso ao dono de novo pedido e nova mensagem; confirmação ao comprador | Pedido de teste gera os dois e-mails, sem cair no spam do Gmail |
| **13 — Publicação** | VPS, Caddy + HTTPS, porta só local, usuário não-root, healthcheck, monitor de uptime, `robots.txt`/`sitemap.xml`, DNS | `https://<domínio>` com cadeado, nota A no SSL Labs, monitor ativo |

### Etapa C — Ativação comercial (jan/fev 2027)

Objetivo: cobrar de verdade com segurança. **~8–12 dias.** Depende de: conta bancária/gateway da LLC aprovados, aval do contador.

| Tarefa | O que fazer | Pronto quando |
|---|---|---|
| **14 — Banco de dados** | SQLite (ou Postgres) + Prisma; migração do `store.json`; reserva por `UPDATE … WHERE status='AVAILABLE'` | Teste: 2 checkouts simultâneos → 1 sucesso e 1 "reserved" |
| **15 — Wire/ACH real** | Instruções bancárias por e-mail após revisão; confirmação manual de recebimento no painel; aviso contra troca de dados bancários | Pedido wire percorre Awaiting Payment → Paid com e-mails |
| **16 — Cartão (Stripe)** | Payment Element, captura manual, 3DS, Radar, tela de revisão com sinais de risco, captura/cancelamento pelo painel, webhooks idempotentes, limite de ticket por meio | Em modo teste: aprovação, recusa, 3DS desafiado e disputa simulada funcionam |
| **17 — Sales tax** | Regras por estado/condado configuráveis; isenção por revenda; relatório de vendas por estado/ano | Exemplos do contador (FL e fora da FL) batem centavo a centavo |
| **18 — Invoice oficial** | Layout aprovado; PDF guardado; *Credit Note* no estorno; reenvio | Contador aprova por escrito os 2 PDFs de exemplo |
| **19 — E-mails completos** | Confirmação, pagamento + invoice anexada, envio com rastreio, cancelamento/estorno; log e reenvio no painel | Todos os e-mails recebidos e legíveis no celular (Gmail e Apple Mail) |
| **20 — Teste ponta a ponta e virada** | Checklist da seção 4 no celular com o cliente, em homologação; depois chaves Stripe live, uma venda real de valor baixo (ex.: US$ 1 em produto oculto) e estorno | Checklist 100% assinado pelo cliente |

---

## 4. Checklist de validação ponta a ponta no celular

Rodar em **iPhone (Safari)** e **Android (Chrome)**, em rede 4G, com o cliente acompanhando. Na Fase 1 (demo), itens marcados (C) ficam para a Etapa C.

**Descoberta e produto**
- [ ] Link do Batgirl enviado pelo WhatsApp mostra foto, nome e preço na prévia.
- [ ] Página abre em menos de 3 s; foto principal nítida; galeria troca as 6 fotos; zoom funciona.
- [ ] Marca, modelo, referência 126710BLNR, condição, caixa/documentos, card date, preço US$ 19,000 e status *Available* corretos.
- [ ] Botões **Buy Now** e **Contact Us** visíveis sem rolar demais.
- [ ] WhatsApp abre com a mensagem pronta citando "GMT-Master II “Batgirl” (Ref. 126710BLNR)"; telefone abre o discador; e-mail abre o app de e-mail; Instagram abre o perfil.
- [ ] Formulário Contact Us envia e a mensagem aparece no painel (e chega por e-mail ao dono).

**Checkout**
- [ ] Formulário preenchível com teclado certo em cada campo (e-mail, telefone, ZIP numérico) e autopreenchimento do navegador.
- [ ] Estado escolhido em lista; imposto e total mudam conforme o estado (C).
- [ ] Erros aparecem ao lado do campo, em inglês claro; enviar duas vezes não cria dois pedidos.
- [ ] Cartão: 3DS aparece e conclui no celular (C); wire: instruções aparecem e chegam por e-mail.
- [ ] Tela de confirmação mostra número do pedido, prazo da reserva e próximos passos.

**Estoque**
- [ ] Logo após o pedido, a vitrine mostra o Batgirl como *Reserved* e sem Buy Now (testar em outro celular).
- [ ] Segundo comprador tentando ao mesmo tempo recebe "currently reserved".
- [ ] Reserva não paga expira no prazo e a peça volta a *Available*.

**Painel (no celular do dono)**
- [ ] Login funciona; senha errada repetida é bloqueada.
- [ ] Pedido aparece com dados do comprador; sinais de risco visíveis (C).
- [ ] Marcar *Paid* (ou capturar no Stripe) → peça vira *Sold* na vitrine.
- [ ] Invoice oficial gerada com número sequencial, dados certos, imposto e total; PDF abre no celular e é enviado por e-mail ao comprador (C).
- [ ] Marcar *Shipped* com rastreio → comprador recebe e-mail com o link de rastreio (C).
- [ ] *Refunded* → peça volta (ou não, conforme escolha) e e-mail de estorno sai (C).
- [ ] Cadastrar um relógio novo com foto tirada pelo celular → aparece na vitrine com a foto.

**Segurança**
- [ ] Link da invoice aberto em aba anônima sem token não mostra o PDF.
- [ ] `/admin` sem login redireciona; `/api/admin/*` sem login responde 401.
- [ ] Site só em HTTPS; IP da VPS na porta 3010 não responde de fora.

---

## 5. Base de orçamento para o cliente

Estrutura sugerida. **Valores de desenvolvimento e mensalidade ficam para o Diego definir**; os de terceiros são estimativas de referência (dez/2026) a conferir.

### 5.1 Desenvolvimento (valor único, por etapa)

| Item | Escopo | Esforço estimado | Valor |
|---|---|---|---|
| Fase 1 (entregue) | Vitrine, produto, Contact Us, checkout de reserva, invoice modelo, painel, Docker | já realizado | a definir |
| Etapa A | Ajustes de demonstração | ~1 dia | a definir (pode entrar na Fase 1) |
| Etapa B | Segurança, publicação, e-mails básicos, backup | ~4–6 dias | a definir |
| Etapa C | Pagamento real, banco de dados, sales tax, invoice oficial, e-mails, teste E2E | ~8–12 dias | a definir |
| Opcionais | 2FA no painel, várias moedas/idiomas, integração com transportadora para etiqueta, Escrow.com, blog/SEO | sob demanda | a definir |

Sugestão de pagamento: 50% no aceite de cada etapa, 50% na entrega; Etapa C só começa com o gateway aprovado.

### 5.2 Hospedagem e mensalidade

| Item | Referência | Quem paga |
|---|---|---|
| Domínio `.com` | ~US$ 10–20/ano | LLC (conta própria) |
| VPS (2 vCPU / 2–4 GB) | ~US$ 6–25/mês | LLC, ou embutido na mensalidade DBL |
| Backup externo (B2/R2) | ~US$ 1–5/mês | idem |
| Resend | grátis até ~3.000 e-mails/mês; ~US$ 20/mês acima | LLC |
| E-mail da loja (Workspace ou similar) | ~US$ 7–14/usuário/mês | LLC |
| Monitoramento/Sentry | plano grátis suficiente | — |
| **Mensalidade DBL** (manutenção, atualizações de segurança, backup e monitoramento, pequenos ajustes até X horas/mês) | a definir | LLC |

### 5.3 Taxas de pagamento (estimativas EUA — confirmar com o provedor)

| Meio | Taxa de referência | Exemplo em US$ 19.000 |
|---|---|---|
| Wire recebido na conta da LLC | taxa fixa do banco, ~US$ 15–30 | ~US$ 15–30 |
| ACH via Stripe | 0,8%, teto de US$ 5 | US$ 5 |
| Cartão via Stripe (cartão dos EUA) | 2,9% + US$ 0,30 | ~US$ 551 |
| Cartão internacional (adicional) | +1,5% (+1% se houver conversão) | +~US$ 285–475 |
| Disputa/chargeback | ~US$ 15 por disputa (+ perda do valor se perder) | — |
| Escrow.com (opcional) | percentual por faixa de valor — cotar | cotar |

Mensagem ao cliente: em ticket alto, cartão custa ~US$ 550 por venda e traz risco de chargeback; wire custa ~US$ 20 e é praticamente definitivo. Daí a recomendação de wire como padrão e cartão com revisão.

### 5.4 Prazo

- Etapa A: até 14/12/2026.
- Etapa B: ~1 semana **após** receber domínio, VPS e contatos.
- Etapa C: ~2 semanas **após** gateway/banco aprovados e aval do contador; meta jan/fev 2027.

### 5.5 Suporte pós-lançamento

- 30 dias de garantia após a virada da Etapa C: correção de defeitos sem custo.
- Depois: mensalidade com SLA (ex.: site fora do ar — resposta em até 4 h úteis; ajuste pequeno — até 3 dias úteis) e banco de horas para evolução.
- Treinamento do dono no painel (1 sessão gravada) e manual curto em inglês ou português.

---

## 6. Pendências com o cliente (para a conversa de segunda)

1. **Domínio `.com`** — qual? Registrado em nome da LLC.
2. **Contatos oficiais** — e-mail, telefone dos EUA, WhatsApp e @ do Instagram.
3. **Gateway/banco** — Stripe? Banco do wire? Aceita a categoria e o ticket? (pedir por escrito).
4. **Hospedagem** — VPS em nome da LLC ou gerenciada pela DBL? (o projeto está pronto para VPS com Docker; Firebase não é necessário).
5. **Contador** — nome/contato para validar invoice e *sales tax*; número de registro de sales tax da Flórida e EIN.
6. **Política comercial** — prazo de reserva para wire, limite de valor para cartão, política de devolução e garantia (texto em inglês para o site e a invoice), transportadora e seguro de envio.
7. **Fotos** — confirmar se as 6 fotos da prévia são as definitivas e se haverá mais relógios para o lançamento.
8. **Orçamento** — enviar com base na seção 5.
