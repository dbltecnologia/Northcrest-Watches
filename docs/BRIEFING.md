# Briefing — Northcrest Watches

*Empresa:* **Northcrest Trading LLC** (Flórida, EUA)  
*Repositório:* `https://github.com/dbltecnologia/Northcrest-Watches`  
*Data do briefing:* 10/12/2026 (organizado em 12/12/2026)  
*Prévia de referência enviada pelo cliente:* [referencia/Northcrest-Watches-previa.html](referencia/Northcrest-Watches-previa.html)

---

## 1. Visão geral

Loja online **em inglês**, voltada ao **público americano**, com preços em **dólares (USD)** e estética de **boutique de relógios de luxo** (tema escuro `#0b1418`, dourado `#dfba83`, tipografia serifada elegante estilo Georgia, responsivo para celular).

- **Primeiro produto:** Rolex GMT-Master II “Batgirl” — **US$ 19.000**
  - Referência: `126710BLNR`
  - Caixa: `40 mm Oystersteel`
  - Bezel: `Black and blue ceramic`
  - Pulseira: `Jubilee`
  - Data no cartão: `July 28, 2025`
  - Acessórios: `Box, card and hang tag`
  - Fotos iniciais: **6 imagens WebP** embutidas na prévia HTML (`referencia/Northcrest-Watches-previa.html`).
- **Cronograma do cliente:** quer o site no ar já agora; operação real de pagamentos prevista para **janeiro/fevereiro de 2027**, assim que a conta bancária/gateway da LLC estiver ativa.

---

## 2. Requisitos do roteiro do cliente

### 2.1 Vitrine e página do produto
- Página inicial otimizada para celular, com foto grande do relógio em destaque e acesso direto à coleção.
- Página do produto com galeria de fotos, marca, modelo, referência, estado/condição, caixa e documentos, preço em USD e disponibilidade (*Available*, *Reserved*, *Sold*).
- Dois botões principais na página do relógio:
  - **Buy Now** (comprar)
  - **Contact Us** (tirar dúvidas)
- **Painel administrativo** para o dono:
  - Cadastrar novos relógios;
  - Trocar/adicionar fotos;
  - Atualizar preços e dados;
  - Marcar peças como disponíveis, reservadas ou vendidas.

### 2.2 Fale Conosco (*Contact Us*)
Página dedicada **Contact Us** + os **4 canais no rodapé**:
1. **E-mail:** link `mailto:` + formulário de contato.
2. **Telefone:** botão clicável para ligar (`tel:`).
3. **WhatsApp:** link com mensagem pronta em inglês que já menciona o modelo/referência do relógio quando o cliente vem da página do produto.
4. **Instagram Direct:** link direto para o perfil comercial da loja.

*(Pendente: receber os 4 contatos oficiais do cliente.)*

### 2.3 Pagamento e controle de pedidos
- Checkout seguro em **USD** com **cartão de crédito** e opção de **transferência bancária (wire/ACH)**, conforme aprovação do provedor.
- **Atenção crítica de risco/alto valor:** antes de fechar o provedor (ex.: Stripe, Authorize.net ou gateway especializado), confirmar se ele aceita comércio de relógios de luxo e processa transações de **US$ 19.000** sem travar/bloquear o saldo.
- **Revisão de pedidos de alto valor** antes do envio.
- Status do pedido no painel:
  - `Awaiting Payment` (aguardando pagamento)
  - `Paid` (pago)
  - `Under Review` (em análise)
  - `Shipped` (enviado)
  - `Refunded` (reembolsado)
- **Reserva de estoque durante o checkout:** travar a peça enquanto o pagamento está em andamento e atualizar o estoque na confirmação, para nunca vender o mesmo relógio duas vezes.
- **Notificações ao cliente:** e-mail de confirmação do pedido e, após o despacho, envio do código de rastreamento.

### 2.4 Invoice e comprovante de pagamento
- Gerar automaticamente uma **invoice em PDF** após confirmação do pagamento, em nome da **Northcrest Trading LLC**, contendo:
  - Numeração sequencial e data;
  - Dados do comprador;
  - Descrição e referência do relógio;
  - Valor, frete, impostos aplicáveis (*sales tax*) e total pago.
- Enviar a invoice + comprovante por e-mail ao comprador e guardar cópia no painel para consulta e reenvio.
- **Validação obrigatória antes de vender:** validar modelo da invoice e configuração de *sales tax* com o contador da LLC na Flórida.

### 2.5 Entrega, testes e propriedade
- Demonstrar no celular um fluxo completo de teste de ponta a ponta (página do Batgirl → checkout → confirmação → invoice PDF → baixa no estoque) antes de ativar vendas reais.
- **Propriedade:** domínio, plataforma da loja e conta de pagamentos devem ficar sob controle da **Northcrest Trading LLC**.
- **Orçamento pedido pelo cliente:** detalhar valor do desenvolvimento, mensalidades/hospedagem, taxas de pagamento, prazo de entrega e suporte pós-lançamento.

---

## 3. Proposta de entrega em 2 fases

Como o cliente quer o site no ar rapidamente mas só vai operar pagamentos reais em jan/fev 2027 (quando abrir a conta da LLC e validar *sales tax*):

### Fase 1 — Vitrine + Painel Admin + Fale Conosco + Fluxo de Reserva/Demo (para subir já)
- Extrair as 6 fotos reais do Rolex Batgirl da prévia HTML.
- Construir a vitrine responsiva fiel ao visual da prévia (Next.js + Tailwind, inglês, USD).
- Construir o **Painel Admin** autenticado (CRUD de relógios, upload de fotos, controle de status *Available / Reserved / Sold*, visualização de pedidos/contatos).
- Página *Contact Us* + rodapé com os 4 canais e mensagem dinâmica de WhatsApp por modelo.
- Fluxo de checkout preparado com **modo consulta/reserva (ou Wire Transfer request)** + geração real de PDF da invoice em modelo prévio, pronto para plugar o gateway real sem retrabalho.
- Publicar no domínio `.com` escolhido (ou subdomínio provisório até o DNS propagar).

### Fase 2 — Pagamento real em USD + Invoice oficial + Rastreio (jan/fev 2027)
- Integrar o provedor aprovado pela LLC (cartão + transferência bancária) com reserva temporária de estoque via transação no banco (evitando venda duplicada).
- Aplicar regras de *sales tax* e layout final da invoice validados pelo contador na Flórida.
- Envio automático de e-mails (confirmação, invoice PDF, código de rastreamento).
- Teste completo ponta a ponta no celular com o cliente antes de virar a chave para produção.

---

## 4. Pendências para o cliente confirmar
1. **Domínio `.com`:** qual domínio prefere registrar (ex.: `northcrestwatches.com`, `northcrest.com` se livre)?
2. **Contatos oficiais:** e-mail, telefone (EUA), número do WhatsApp e `@` do Instagram.
3. **Provedor de pagamento:** qual gateway/banco a LLC vai usar (Stripe, PayPal, banco americano para Wire)?
4. **Hospedagem e banco:** confirmar se fica no Firebase/App Hosting ou na VPS alugada (e já sob conta/controle da LLC ou da DBL com repasse).
5. **Orçamento:** enviar ao Cláudio os valores de desenvolvimento, mensalidade, prazo e suporte.
