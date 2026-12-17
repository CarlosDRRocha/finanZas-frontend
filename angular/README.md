# FinanZas — Angular + TypeScript (migração, fase 1)

Nova versão do frontend do **FinanZas** em **Angular 22 + TypeScript strict**,
com standalone components, rotas lazy-loaded, HttpClient tipado e Firebase Auth.
Ela convive com o app React original na raiz do repositório durante a migração;
nada do React foi removido nesta fase.

> Projeto original de [Dimitri Monteiro](https://github.com/dimitrimonteiro)
> ([finanZas-frontend](https://github.com/dimitrimonteiro/finanZas-frontend),
> parte do ecossistema [FinanZas](https://github.com/dimitrimonteiro/finanZas)).
> Este diretório é a migração feita no fork de Carlos Daniel Ribeiro Rocha,
> com crédito ao autor original.

## O que já funciona

- **Autenticação Firebase**: login (e-mail/senha e Google), cadastro,
  esqueci-senha, guard de rotas e interceptor que anexa o ID token
  (`Authorization: Bearer …`) só nas chamadas à API do FinanZas.
- **Dashboard**: insights do mês (`GET /insights/resumo?mes=YYYY-MM`),
  lançamento rápido com rascunho + confirmação (`POST /lancamentos/rapido`)
  e geração das recorrências do mês.
- **Entradas e saídas**: listar, criar, editar e excluir, com navegação por mês
  e total do mês (componente compartilhado e tipado).
- **Metas**: CRUD, progresso, aportes (criar, listar histórico, excluir).
- **Orçamentos**: limite por categoria, gasto do mês e barra de uso (alerta ≥ 80%).
- **Recorrências**: CRUD, pausar/ativar e gerar lançamentos do mês.
- **Relatórios**: totais, saldo, taxa de poupança, gastos por categoria,
  fixas × variáveis e lançamentos do mês.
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
  `http://localhost:8080/api`). A configuração de produção
  (`environment.production.ts`, aplicada via `fileReplacements`) traz como
  exemplo o backend público usado pelo app React; troque pelo seu deploy.
- **Firebase**: os arquivos de ambiente trazem apenas placeholders
  (`REPLACE_WITH_YOUR_FIREBASE_API_KEY` etc.). Crie um projeto no
  [Firebase Console](https://console.firebase.google.com), ative
  Authentication (e-mail/senha e Google) e cole a configuração do seu app
  web em `environment.ts` / `environment.production.ts`. As chaves do projeto
  original **não** foram copiadas. O backend valida o ID token, então o
  `projectId` precisa ser o mesmo configurado nele (`FIREBASE_PROJECT_ID`).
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

Fase 1 é funcional, mas ainda não é paridade total com o React:

- Sem gráficos (Recharts no React): relatórios usam barras em CSS puro.
- Sem notificações in-app/sino, toasts nem animações (Chakra/Framer Motion).
- Sem exportação em PDF/JSON das configurações (CSV do backend já funciona).
- Sem máscara de moeda nos inputs nem date picker customizado
  (inputs nativos `number`/`date`).
- Tema único escuro; sem alternância claro/escuro.
- Testes cobrem formatação/datas e o mapeamento de endpoints do
  `ApiService`; faltam testes de componentes e e2e.
- O app ainda não foi validado contra um backend + Firebase reais de ponta
  a ponta (build e testes unitários passam; ver PR-DESCRIPTION.md).

Próximos passos sugeridos: validar contra o backend real, gráficos,
notificações, PDF, e só então substituir o React na raiz.
