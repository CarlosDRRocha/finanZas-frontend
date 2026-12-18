# FinanZas — Angular + TypeScript (migração, fases 1 e 2)

Nova versão do frontend do **FinanZas** em **Angular 22 + TypeScript strict**,
com standalone components, rotas lazy-loaded, HttpClient tipado e Firebase Auth.
Ela convive com o app React original na raiz do repositório durante a migração;
nada do React foi removido nesta fase.

> Projeto original de [Dimitri Monteiro](https://github.com/dimitrimonteiro)
> ([finanZas-frontend](https://github.com/dimitrimonteiro/finanZas-frontend),
> parte do ecossistema [FinanZas](https://github.com/dimitrimonteiro/finanZas)).
> Este diretório é a migração feita no fork de Carlos Daniel Ribeiro Rocha,
> com crédito ao autor original.

## App publicado

**https://carlosdrrocha.github.io/finanZas-frontend/** — build de produção
publicado no GitHub Pages, ligado ao backend real no Render
(`https://finanzas-backend-6dup.onrender.com/api`, plano gratuito: a primeira
requisição após inatividade pode demorar ~1 min para acordar o serviço) e ao
Firebase Auth do projeto `finanzas-265db`. Cadastre-se ou entre com sua conta
para usar o sistema de verdade.

## Instalar como app (PWA)

O FinanZas é um PWA instalável, sem loja de aplicativos:

- **Android (Chrome)**: abra https://carlosdrrocha.github.io/finanZas-frontend/,
  toque no botão **Instalar app** (ou no menu ⋮ → **Instalar aplicativo**).
- **iPhone (Safari)**: abra o link, toque em **Compartilhar** e depois em
  **Adicionar à Tela de Início**.
- **Desktop (Chrome/Edge)**: clique no ícone de instalar na barra de endereço
  ou no botão **Instalar app**.

Instalado, ele abre em tela cheia com ícone próprio. O service worker
(`@angular/service-worker`) faz cache apenas do app shell; chamadas à API no
Render e ao Firebase nunca são cacheadas, então os dados são sempre os reais.

## Modo demonstração

Continua disponível para avaliação sem cadastro: a configuração `demo`
(`ng build --configuration demo`) troca o ambiente por
`environment.demo.ts` (`demo: true`), o que ativa um interceptor que responde
às chamadas da API a partir de dados de exemplo em memória
(`demo-data.service.ts`) e um login de demonstração sem Firebase (botão
**Entrar na demo**, banner de aviso; recarregar a página restaura os dados
iniciais). O build de produção não mostra o botão nem o banner de demo. O
deploy no Pages é automático a cada push na `main`.

## O que já funciona

- **Autenticação Firebase**: login (e-mail/senha e Google), cadastro,
  esqueci-senha, guard de rotas e interceptor que anexa o ID token
  (`Authorization: Bearer …`) só nas chamadas à API do FinanZas.
- **Dashboard**: insights do mês (`GET /insights/resumo?mes=YYYY-MM`),
  lançamento rápido com rascunho + confirmação (`POST /lancamentos/rapido`),
  desfazer último lançamento (`POST /lancamentos/desfazer-ultimo`),
  geração das recorrências do mês e **gráficos SVG** (entradas × saídas
  vs. mês anterior e donut de gastos por categoria).
- **Entradas e saídas**: listar, criar, editar e excluir, com navegação por mês
  e total do mês (componente compartilhado e tipado).
- **Metas**: CRUD, progresso, aportes (criar, listar histórico, excluir).
- **Orçamentos**: limite por categoria, gasto do mês e barra de uso (alerta ≥ 80%).
- **Recorrências**: CRUD, pausar/ativar e gerar lançamentos do mês.
- **Relatórios**: totais, saldo, taxa de poupança, **gráfico de barras dos
  últimos 6 meses**, donut de saídas por categoria, fixas × variáveis e
  lançamentos do mês.
- **Toasts** de sucesso/erro nas ações principais (lançamentos, metas,
  orçamentos, recorrências, lançamento rápido e desfazer).
- **Máscara de moeda BRL** nos campos de valor (`1.234,56`), com o modelo
  continuando `number` para a API.
- **Tema claro/escuro** com variáveis CSS, persistido em `localStorage` e
  respeitando `prefers-color-scheme` na primeira visita.
- **Configurações**: nome, senha e e-mail (com reautenticação), vínculo do
  WhatsApp (gerar código `CONECTAR`, listar, desvincular) e exportação/
  importação CSV (`GET /export/transacoes.csv`, `POST /import/transacoes`).

O contrato da API foi conferido nos controllers do
[finanZas-backend](https://github.com/dimitrimonteiro/finanZas-backend).
Endpoints só do bot (`POST /whatsapp/vincular`, `GET /whatsapp/status`,
`DELETE /whatsapp/vinculo`) não são usados pelo frontend web.

## Como rodar

Pré-requisitos: Node.js 20+ (desenvolvido com Node 24) e o backend do
FinanZas rodando (padrão: `http://localhost:8080/api`).

```bash
cd angular
npm ci
npm start          # http://localhost:4200
npm run build      # produção em dist/finanzas-angular
npm run test:ci    # testes unitários (Vitest)
```

## Configuração

- **API**: `src/environments/environment.ts` (`apiUrl`, padrão
  `http://localhost:8080/api` para desenvolvimento). A configuração de
  produção (`environment.production.ts`, aplicada via `fileReplacements`)
  aponta para o backend publicado no Render e usa `baseHref`
  `/finanZas-frontend/` com rotas em hash, para funcionar no subcaminho do
  GitHub Pages (refresh e links diretos sem 404).
- **Firebase**: produção usa a configuração web pública do projeto
  `finanzas-265db` (a `apiKey` web é pública por natureza). O ambiente de
  desenvolvimento continua com placeholders: para rodar localmente com login
  real, cole a configuração do seu app web em `environment.ts`. As chaves do
  projeto original **não** foram copiadas. O backend valida o ID token, então
  o `projectId` precisa ser o mesmo configurado nele (`FIREBASE_PROJECT_ID`).
- **WhatsApp**: `whatsappNumber` (só dígitos, com DDI+DDD) habilita o atalho
  para o bot; vazio oculta o link.

## Estrutura

```
src/app/
  core/       modelos tipados, ApiService, AuthService, interceptor, guard, formatação (BRL/datas)
  features/   auth, dashboard, transações (entradas/saídas), metas, orçamentos,
              recorrentes, relatórios, configurações
```

## Status da migração e lacunas de paridade (honesto)

Fases 1 e 2 funcionais, mas ainda não é paridade total com o React:

- Gráficos são SVG próprios (sem Recharts): barras agrupadas e donut com
  legenda, valores em BRL e rótulos acessíveis.
- Toasts cobrem sucesso/erro das ações principais; o sino de notificações
  do React (alertas gerados no cliente a partir de entradas/saídas/
  orçamentos/metas, sem endpoint próprio no backend) ainda não foi portado.
- Sem exportação em PDF/JSON das configurações (CSV do backend já funciona).
- Máscara de moeda BRL nos inputs de valor; date picker continua nativo.
- Tema claro/escuro com alternância no menu lateral.
- Testes unitários cobrem formatação/datas, mapeamento de endpoints,
  transformação de dados dos gráficos, máscara de moeda e o serviço de
  toasts; faltam testes de componentes e e2e.
- Backend real publicado no Render e Firebase próprio configurados no build
  de produção; a validação ponta a ponta com conta real (cadastro, login,
  CRUD) é o passo seguinte ao deploy.
