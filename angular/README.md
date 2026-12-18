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

## Demo pública

**https://carlosdrrocha.github.io/finanZas-frontend/** — build de
demonstração publicado no GitHub Pages, sem login e sem backend: clique em
**Entrar na demo** e navegue com dados de exemplo em memória (dashboard com
gráficos, CRUD de lançamentos, metas, orçamentos, recorrências e relatórios
funcionando; recarregar a página restaura os dados iniciais).

Como funciona: a configuração `demo` (`ng build --configuration demo`) troca
o ambiente por `environment.demo.ts` (`demo: true`), o que ativa um
interceptor que responde às chamadas da API a partir de dados de exemplo
(`demo-data.service.ts`) e um login de demonstração sem Firebase. Fora do
build demo, o comportamento é o normal (Firebase + backend real). O deploy é
automático a cada push na `main` pelo workflow do GitHub Pages.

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
- O app ainda não foi validado contra um backend + Firebase reais de ponta
  a ponta (build e testes unitários passam).
