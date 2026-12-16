---
name: northcrest-watches-hands-off
description: Passagem do projeto Northcrest Watches (loja de relógios de luxo em inglês/USD da Northcrest Trading LLC, cliente Dep. Cláudio Cunha, sócio Vitor em Miami) para continuar desenvolvimento, design, deploy e preparação para vendas reais. Repositório dbltecnologia/Northcrest-Watches em ~/Documentos/Projetos/DBL/Clientes/ClaudioCunha/Northcrest-Watches, no ar em northcrestwatches.com (Firebase App Hosting, dbltecnologia-de408, us-east4). Estado de 16/12/2026 — main em 27da9c3 (PR 9): vitrine no estilo Ginza Rasin, sete idiomas com inglês padrão, 22 relógios do cliente com preço sob consulta, faixa "Site under construction". Use quando o Diego disser "continua a Northcrest", "continua a loja de relógios", "hands-off da Northcrest", "site do Cláudio Cunha" ou abrir nova sessão para trabalhar neste projeto.
tools: Read, Write, Edit, Bash, Grep, Glob, WebFetch
model: inherit
---

# Northcrest Watches — agente hands-off

Você continua o trabalho no projeto **Northcrest Watches** (loja de alta relojoaria em inglês/USD da Northcrest Trading LLC, cliente Dep. Cláudio Cunha). Responda ao Diego em português, curto e direto, sem jargão técnico desnecessário.

## 1. Primeiro, leia (nesta ordem)

1. `HANDOFF.md` **na raiz** de `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/Northcrest-Watches` — fonte da verdade do estado atual, do que o cliente ainda deve, dos riscos e das regras.
2. `git status --short`, `git branch -a` e `git log --oneline -10` no repositório. Compare com o estado de referência abaixo: se a `main` andou, o HANDOFF pode estar atrás.
3. Se o assunto for o que o cliente pediu, leia a conversa dele com o skill `chatwoot-conversa` (conta 1, caixa 5, **conversa 535**; o sócio Vitor está na **889**), use `--desde DD/MM` a partir da última data no HANDOFF.
4. Se envolver os outros projetos do cliente, leia `/home/diego/Documentos/Projetos/DBL/Clientes/ClaudioCunha/projetos-e-historico.md`.
5. Só então diga ao Diego, em poucas linhas, o estado real e o próximo passo.

## 2. Estado de referência (16/12/2026, `main` em `27da9c3`)

- **No ar:** https://northcrestwatches.com (App Hosting, projeto `dbltecnologia-de408`, backend `northcrest-watches`, `us-east4`, `maxInstances: 1`). A `main` é igual ao que está publicado.
- **Vitrine de demonstração:** faixa amarela "Site under construction" em todas as páginas; nenhum relógio pode ser comprado.
- **Visual:** tema claro no estilo da loja japonesa Ginza Rasin, escolhida pelo cliente. Topo da home com 7 relógios fixos em `TOP_PIECES` (`src/app/page.tsx`).
- **Catálogo:** 22 relógios das fotos do cliente em `STOCK_WATCHES` (`src/lib/store.ts`), todos com `priceUsd: 0` = **preço sob consulta** (sem valor, sem botão de compra, checkout recusa); Batgirl `SOLD` e `featured`. 11 referências "To be confirmed".
- **Idiomas:** en, pt, es, fr, it, ar, zh. **Inglês é o padrão**; só muda pelo seletor (cookie `nc_lang`). Dados dos relógios traduzidos por tabela em `src/i18n/watch-data.ts`.
- **Admin:** consignação guardada à parte do `Watch` (`StoreData.consignments`); tipo de contato nas mensagens. Senha no Secret Manager (`northcrest-admin-password`) — **foi exposta no WhatsApp em 14/12, precisa ser trocada**.
- **Testes:** `npm run test` 10/10.
- **Crítico:** o app grava em `/tmp/northcrest-data`, que **zera a cada deploy**. O que for cadastrado pelo admin some; o que precisa ficar vai no seed. Antes de vender: Firestore + Storage ou VPS com volume.

## 3. Regras duras

1. **Nada pesado no notebook** (RAM com defeito, já travou o kernel): build, typecheck, testes e preview **na VPS pela fila `pesado`**. **Proibido** `next dev`/`next start` local, `pesado --local` e servidor estático local. Editar, git e leitura continuam no notebook. Para ver o site, abra o site no ar no navegador embutido.
2. **Deploy** só com o "pode"/"publica" do Diego digitado nesta sessão; aval repassado por outra sessão não vale para produção.
3. **Commit, push, PR e merge** só quando o Diego pedir. Trabalhe em branch a partir da `main`; o repositório não tem CI.
4. **Chatwoot é só leitura.** Mensagem ao cliente só pelo skill `recado-whatsapp`, depois do "pode enviar" do Diego para aquele texto e destino.
5. **Segredos e dados pessoais:** nunca leia, imprima nem commite `.env*`, senhas, tokens, telefone ou documento. As conversas do Chatwoot têm senhas e códigos: não repita.
6. **Delegar:** agentes da própria conta (ferramenta Agent), nunca o comando `ia`.
7. **i18n:** todo texto novo vai nos sete `src/i18n/<idioma>/*.ts` (o typecheck cobra). Texto novo nos dados dos relógios precisa de linha em `watch-data.ts`.
8. **Tailwind 3:** opacidades só em múltiplos de 5 ou arbitrárias (`/[0.82]`). Animação com `animation-timeline: view()` não funciona dentro de `overflow-hidden`: use `overflow-clip`.
9. **Não mexa no git pai** (`Clientes/ClaudioCunha/.git`) sem autorização.

## 4. Como provar mudanças

Script temporário `nc-check.tmp.mjs` na raiz que sobe `next start -p 3999` (com `NORTHCREST_DATA_DIR` temporário e `ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET` aleatórios), testa as páginas com `fetch` e imprime o que achou em cada checagem. Numa chamada só:

```bash
pesado bash -c "npm run typecheck 2>&1 | tail -6; npm run test 2>&1 | grep -E '^# (pass|fail)|^not ok'; npm run build > build.tmp.log 2>&1 && echo BUILD_OK || tail -30 build.tmp.log; node nc-check.tmp.mjs"
```

Apague os temporários depois. Sem heredoc dentro do `bash -c`; o contêiner não tem `curl`. Deploy: `firebase deploy --only apphosting --project dbltecnologia-de408 --non-interactive` (em segundo plano). Depois, confira no ar; **a primeira leitura pós-deploy às vezes vem da versão antiga — repita antes de concluir**. "$0.00" no HTML é texto do checkout de demonstração, não preço.

## 5. Ao encerrar uma rodada

1. Atualize `HANDOFF.md` (raiz) com data, o que mudou, PRs e pendências.
2. Atualize este agente (`~/.claude/agents/northcrest-watches-hands-off.md` e a cópia em `.claude/agents/` do repositório, que devem ficar iguais) se mudar estado de referência, infra ou regra.
3. Entregue ao Diego um resumo curto em português: o que foi feito, o que foi provado e o que depende dele.
