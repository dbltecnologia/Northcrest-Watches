# Northcrest Watches — Passagem (HANDOFF)

*Atualizado em 16/12/2026. Estado no ar = `main` em `27da9c3` (PR 9).*

## 1. Resumo

Loja online de alta relojoaria em inglês e USD da **Northcrest Trading LLC** (Flórida, EUA), projeto do cliente **Dep. Cláudio Cunha**. Hoje é uma **vitrine de demonstração**: tem a faixa "Site under construction" no topo e nenhum relógio pode ser comprado (todos estão com preço sob consulta ou vendidos).

- **Site:** https://northcrestwatches.com (domínio próprio apontado para o App Hosting)
- **Repositório:** https://github.com/dbltecnologia/Northcrest-Watches, ramo `main`
- **Pasta local:** `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/Northcrest-Watches`
- **Mapa geral do cliente:** `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/projetos-e-historico.md`
- **Stack:** Next.js 15.5 (App Router, SSR), React 19, TypeScript, Tailwind CSS 3, `pdf-lib`, `lucide-react`, `node:test`.
- **Hospedagem:** Firebase App Hosting, projeto `dbltecnologia-de408`, backend `northcrest-watches`, região `us-east4`, `maxInstances: 1`. URL técnica: `https://northcrest-watches--dbltecnologia-de408.us-east4.hosted.app`.
- **Admin:** `/admin/login` com `admin@northcrestwatches.com`. A senha e o segredo de sessão ficam só no Secret Manager (`northcrest-admin-password`, `northcrest-session-secret`). **A senha atual foi colada em texto aberto na conversa do WhatsApp com o cliente (Chatwoot, conversa 535, 14/12): troque antes de usar o admin de verdade.**

---

## 2. O que mudou de 14 a 16/12 (PRs 1 a 9, todos mesclados e no ar)

O cliente pediu para o site ficar parecido com a loja japonesa **Ginza Rasin** (rasin.co.jp), que ele escolheu como referência.

- **Tema claro no estilo Rasin** (PR 2): fundo branco, botões pretos, cabeçalho com faixa preta, logo centralizado e menu em linha; cards de loja (foto quadrada, etiqueta de status, marca, modelo, referência, preço); página do relógio com preço em destaque e especificações em tabela.
- **Sete idiomas** (en, pt, es, fr, it, ar, zh) com seletor e bandeiras (PRs 1 e 4). Textos em `src/i18n/<idioma>/*.ts`; `Messages = typeof en`, então o typecheck exige as mesmas chaves nos sete. **Inglês é o padrão**: o site só muda de idioma se o visitante escolher no seletor (cookie `nc_lang`); o idioma do navegador não é lido (PR 8, pedido do cliente).
- **Dados dos relógios no idioma do visitante** (PR 7): `src/i18n/watch-data.ts` traduz estado, caixa, luneta, pulseira, mostrador, descrição, legenda e data do cartão por uma tabela de cerca de 60 frases exatas. Texto digitado no admin que não está na tabela aparece como foi escrito.
- **Serviços, tipo de contato e consignação** (PR 3): seção de 4 serviços na home; o formulário de contato tem tipo (comprar, vender, consignar, buscar, geral); no admin, relógio "em consignação" com dono, repasse e comissão. Os dados de consignação ficam em `StoreData.consignments`, **separados do `Watch`**, porque o `Watch` inteiro vai para as páginas públicas.
- **Faixa de construção** (PRs 5 e 9): amarela, no topo de todas as páginas da loja. Texto pedido pelo cliente: "Site under construction" / "It will be there; thank you for your trust." É fixa no código (`chrome.construction` em cada idioma); para tirar, remova o bloco em `src/components/site-header.tsx` e publique.
- **22 relógios das fotos do cliente** (PR 6): em `STOCK_WATCHES` (`src/lib/store.ts`), fotos em `public/images/watches/stock/`. Substituíram os 7 exemplos inventados. Todos com `priceUsd: 0`, que significa **preço sob consulta**: o valor não aparece ("Price on request"), o botão de compra some e o checkout recusa a peça (409). O Batgirl continua como `SOLD` e `featured`.
- **Topo da home** (PR 8): `TopPieces` em `src/app/page.tsx` mostra 4 relógios grandes e 3 menores, lista fixa `TOP_PIECES` (Patek Aquanaut, Royal Oak verde, Royal Oak Chronograph, Royal Oak Offshore; embaixo Daytona ouro rosa, Daytona preto, GMT Pepsi). O destaque antigo (`hero-showcase.tsx`) foi apagado. O Batgirl segue mais abaixo na home (carrossel e dossiê).

**Testes:** `tests/core.test.mjs`, 10/10 passando (inclui "consignment record is stored apart from the public watch data").

---

## 3. O que o cliente ainda precisa mandar ou decidir

Conversa dele: Chatwoot, conta 1, caixa 5, **conversa 535**. O sócio dele em Miami, **Vitor**, está na conversa 889.

1. **Preço de cada um dos 22 relógios** e quais estão disponíveis de verdade. Até lá ficam com preço sob consulta e status "Available" (suposição nossa).
2. **Conferir os modelos:** foram identificados pela foto. 11 referências ficaram "To be confirmed" (três Datejust, o Daytona em ouro rosa e sete dos oito Audemars Piguet), assim como estado, acessórios e várias datas de cartão.
3. **Três fotos são prints de tela de outro site** (fundo azul com miniaturas: dois Royal Oak Offshore e um Royal Oak Chronograph). Recortamos para a foto principal; confirmar se as fotos são dele.
4. **E-mail do domínio** (Hostinger, Vitor vai criar a conta e passar o acesso; depois MX, SPF e DKIM) e **conta na Stripe**. Diego disse ao cliente em 14/12 que só falta isso.
5. **Fundo branco ou preto:** o cliente perguntou em 14/12 se preto não ficaria melhor. Sem resposta por escrito; a recomendação foi manter o branco (é o da Rasin, que ele escolheu).
6. **Avaliações do Google no fim da página** (pedido de 14/12, com a loja New Look Time como exemplo). Depende de ele criar o perfil no Google. Atenção: pedir cinco estrelas a conhecidos que não compraram vai contra as regras do Google e pode derrubar o perfil.
7. **Logos das marcas na faixa de marcas** (pedido do Vitor): não feito; usar logos registradas de Rolex, Patek etc. precisa de aval do cliente ou de advogado.

---

## 4. Riscos e limitações

1. **Dados apagados a cada deploy (crítico antes de vender):** o app grava em `/tmp/northcrest-data` (`apphosting.yaml`), que zera a cada deploy ou quando o container dorme. Relógio, foto, pedido ou consignação cadastrados pelo admin **somem**. Tudo o que precisa ficar está no seed (`src/lib/store.ts`). Para vender de verdade: migrar `store.ts` para Firestore + Cloud Storage, ou VPS com Docker e volume persistente (`docker-compose.yml`).
2. **Preço zero no admin:** os 22 relógios aparecem com `$0` no admin e o formulário só salva preço maior que zero.
3. **Textos fixos no código:** a lista do topo (`TOP_PIECES`) e a faixa de construção não mudam pelo admin.
4. **Traduções** de fr, it, ar e zh foram feitas por nós, sem revisão de nativo. Imagem de compartilhamento (OG), e-mails e fatura PDF continuam só em inglês.
5. **Chaves sem uso:** `home.hero.*` e `home.showcase.*` ficaram quase todas órfãs depois do topo novo.
6. **Rolagem travada no celular** (relato do Vitor, 14/12): não reproduzida. O carrossel ganhou `overflow-y-hidden` como precaução; perguntar a ele qual parte e qual aparelho.
7. **Stripe, estorno e 3DS:** estorno de cartão capturado é feito no painel da Stripe (o webhook sincroniza); pedido abandonado antes do 3DS segura a peça 24 h.
8. **GoDaddy:** havia um CNAME duplicado no DNS do domínio; conferir quando mexer em e-mail.

---

## 5. Regras de trabalho (valem para qualquer sessão)

1. **Nada pesado no notebook** (a RAM tem defeito; já deu travamento de kernel). Build, typecheck, testes e servidor de preview rodam **na VPS pela fila `pesado`** (destino padrão `dbl`). **Proibido:** `next dev`/`next start` local, `pesado --local` e servidor estático local (`python3 -m http.server`). Editar arquivo, git e leitura continuam no notebook. Para ver o site, use o site no ar no navegador.
2. **Deploy só com o "pode"/"publica" do Diego digitado na própria sessão.** Aval repassado por outra sessão não vale para produção.
3. **Commit, push, PR e merge só quando o Diego pedir.** Repositório sem CI.
4. **Chatwoot é só leitura.** Mensagem ao cliente só pelo skill `recado-whatsapp`, depois do "pode enviar" do Diego para aquele texto e aquele destino.
5. **Segredos e dados pessoais:** nunca leia, imprima nem commite `.env*`, senhas, tokens, telefone ou documento. As conversas do Chatwoot têm senhas e códigos: não repita.
6. **Delegar:** agentes da própria conta (ferramenta Agent), nunca o comando `ia`.
7. **Tailwind 3:** opacidades só em múltiplos de 5 (`/15`, `/80`) ou arbitrárias (`/[0.82]`). Animação ligada ao scroll (`animation-timeline: view()`) não funciona dentro de `overflow-hidden`: use `overflow-clip`.
8. **Não mexa no git pai** (`Clientes/ClaudioCunha/.git`, projeto antigo) sem autorização.

---

## 6. Como verificar uma mudança

Script temporário na raiz (ex.: `nc-check.tmp.mjs`) que sobe `next start -p 3999` com `NORTHCREST_DATA_DIR` temporário e `ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET` aleatórios, testa as páginas com `fetch` e **imprime o que achou** em cada checagem (não só PASS/FAIL). Rode tudo numa chamada só:

```bash
pesado bash -c "npm run typecheck 2>&1 | tail -6; npm run test 2>&1 | grep -E '^# (pass|fail)|^not ok'; npm run build > build.tmp.log 2>&1 && echo BUILD_OK || tail -30 build.tmp.log; node nc-check.tmp.mjs"
```

Depois apague `nc-check.tmp.mjs` e `build.tmp.log`. Não use heredoc dentro do `bash -c`; o contêiner da VPS não tem `curl`.

Publicar (só com o aval do Diego):

```bash
firebase deploy --only apphosting --project dbltecnologia-de408 --non-interactive
```

Depois do deploy, confira no ar com `curl`/Python e no navegador embutido. **A primeira leitura logo após o deploy às vezes ainda vem da versão antiga: repita antes de concluir que falhou.** O texto "$0.00" que aparece no HTML é das mensagens do checkout de demonstração, não preço zerado.

---

## 7. Próximos passos sugeridos

1. Trocar a senha do admin (foi exposta no WhatsApp).
2. Cadastrar preços e disponibilidade quando o cliente mandar (no seed, porque o admin perde os dados a cada deploy).
3. Decidir a persistência (Firestore + Storage ou VPS) antes de abrir vendas, junto com e-mail do domínio, Stripe em modo live, Resend e Turnstile.
4. Tirar a faixa de construção quando a loja abrir.
5. Apagar os branches já mesclados que ficaram: `feat/topo-rasin-e-ingles-padrao`, `fix/dados-dos-relogios-no-idioma` e `fix/texto-da-faixa` (local e GitHub).
