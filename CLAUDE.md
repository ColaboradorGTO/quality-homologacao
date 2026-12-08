# CLAUDE.md — Frontend `web/` (Quality — Homologação)

Guia de arquitetura do frontend React. Escopo: **somente a pasta `web/`**.
A API (backend) é externa e consumida via HTTP: `https://quality-api-homologacao.vercel.app` (definida em [src/api/api.js](src/api/api.js)).

---

## Arquitetura adotada

**Arquitetura em camadas, organizada por feature (módulo de negócio)** — modelo do [*Bulletproof React*](https://github.com/alan2207/bulletproof-react), com separação **Container × Apresentação** e **colocation**.

### Por que este modelo
| Evidência no código | Princípio |
|---|---|
| `componets/<Modulo>/Components/Action<Nome>/` (Financeiro, Comercial, RH…) | Organização **por feature/domínio**, não por tipo de arquivo |
| `ActionAdiantamento/` com `hooks/`, `schema/`, `adiantamentoService.js`, `Acompanhar/`, `Pagamento/` | **Colocation** — tudo da funcionalidade junto |
| `api/` → `services/` → `hooks/` → componentes | **Camadas** com dependência em um único sentido (UI nunca instancia axios) |
| `pages/DashBoard<Modulo>` orquestra; Actions e componentes base exibem | **Container × Apresentação** |
| React Query (estado do servidor) + Context (auth, sidebar) | Separação **server state × UI state** |

### O que NÃO é (não forçar estes padrões)
- **Clean Architecture / Hexagonal** — não há camada de domínio (entities/use cases) independente do React; a regra de negócio vive em hooks e services.
- **MVC / MVVM formal** — hooks se parecem com ViewModels, mas não há Model separado.
- **Atomic Design** — `Buttons/`, `Inputs/`, `Modais/` são componentes base, sem hierarquia átomo/molécula/organismo.
- **Feature-Sliced Design** — não há as camadas formais nem regras de import entre elas.

### Padrão de referência
**[ActionAdiantamento](src/componets/Financeiro/Components/ActionAdiantamento/)** é o modelo a seguir para toda feature nova:

```
Action<Nome>/
├── <SubFluxo>/                 # ex.: Acompanhar/, Pagamento/
│   ├── actionPesquisa<Nome>.jsx  # filtros (container da feature)
│   ├── actionLista<Nome>.jsx     # tabela (apresentação)
│   ├── action<Nome>Modal.jsx / formulario*.jsx
│   ├── hooks/use<Acao>.jsx       # estado + useQuery/useMutation
│   └── schema/use<Acao>Schema.js # Yup
├── hooks/                      # hooks compartilhados da feature
├── Cards/                      # componentes visuais da feature
└── <nome>Service.js            # montagem de URL + services/api
```

Regras de dependência:
```
componente (jsx) → hook da feature → <nome>Service.js → services/ → api/funcRequest → api/api
        ↘ componentes base (Buttons, Inputs, Modais, Tables)  ↘ utils/ (puro)
```
- Componentes **não** chamam `get/post` diretamente — passam por hook/service.
- `utils/` não importa React nem `api/`.
- Uma feature não importa arquivos internos de outra feature; o que for compartilhado sobe para `hooks/`, `services/`, `utils/` ou componentes base.

### Desvios conhecidos (dívida técnica)
1. **Telas antigas monolíticas** (ex.: [actionPesquisaVendasLoja.jsx](src/componets/Financeiro/Components/ActionVendasLoja/actionPesquisaVendasLoja.jsx)) — estado, fetch e paginação no próprio componente.
2. **Roteamento interno sem URL** — `switch(componentToShow)` nas DashBoards em vez de rotas aninhadas do React Router.
3. **`localStorage` como estado global** (`moduloselecionado`, `menuFilhoSelecionado`) em vez de Context/React Query.
4. **Sem API pública por módulo** — não há `index.js` de entrada em cada feature; imports atravessam pastas internas.

### Como evoluir (ao tocar em uma tela)
- Extrair lógica para `hooks/use<Acao>.jsx` e a busca para `<nome>Service.js`.
- Substituir paginação manual por `buscarTodasPaginas` ([services/paginatedFetch.js](src/services/paginatedFetch.js)).
- Mover validações para `schema/` com Yup + React Hook Form.
- Não fazer refatorações amplas fora do escopo da tarefa: migrar de forma incremental.

---

## 1. Stack

| Área | Tecnologia |
|---|---|
| Build / Dev server | Vite 4 + `@vitejs/plugin-react` |
| UI | React 18 (StrictMode), PrimeReact 10 (DataTable/Column), React-Bootstrap 5, PrimeFlex, CSS do template SmartAdmin (`css/app.bundle.css`) |
| Roteamento | React Router DOM v6 (`BrowserRouter`, `Routes`, `lazy` + `Suspense`) |
| Estado de servidor / cache | React Query v3 (`QueryClientProvider`, `useQuery`, `useMutation`) |
| Estado global de app | Context API (`AuthProvider`, `SidebarProvider`, contextos por módulo) + `localStorage` |
| HTTP | Axios (instância única) |
| Formulários / validação | React Hook Form + Yup (`@hookform/resolvers`) |
| Feedback / alertas | SweetAlert2 |
| Exportação / impressão | jsPDF + autotable, @react-pdf/renderer, xlsx / ExcelJS, react-csv, file-saver, react-to-print, html2canvas, JSZip |
| Domínio fiscal / etiquetas | webdanfe, xml2js, react-xml-viewer, react-jsbarcode, gerador ZPL ([src/utils/zplGenerator.js](src/utils/zplGenerator.js)) |
| Gráficos | Chart.js |
| Deploy | Vercel (SPA rewrite → `index.html`, ver [vercel.json](vercel.json)) |

### Comandos

```bash
npm run dev       # Vite dev server
npm run build     # build de produção em dist/
npm run preview   # serve o build
npm run lint      # ESLint (js/jsx, --max-warnings 0)
```

Estilo de código: [.editorconfig](.editorconfig) → 2 espaços, UTF-8.

---

## 2. Estrutura de pastas

```
web/
├── index.html                 # ponto de montagem (#root)
├── vite.config.js             # manualChunks (vendor, router, query, primereact, utils)
├── vercel.json                # rewrite SPA
├── css/                       # CSS global do template (app.bundle.css, fa-*, datagrid)
├── public/img/icons/          # ícones dos cards de módulos
└── src/
    ├── main.jsx               # bootstrap: Providers globais
    ├── App.jsx                # temas PrimeReact + <RoutesMain/>
    ├── api/                   # CAMADA DE ACESSO HTTP
    │   ├── api.js             #   instância axios (BASE_URL, timeout)
    │   ├── funcRequest.js     #   get / post / put / postFile / deleteRequest (+ Bearer token)
    │   └── uploadAnexo*.js    #   uploads específicos
    ├── services/              # SERVIÇOS TRANSVERSAIS (sem UI)
    │   ├── paginatedFetch.js  #   buscarTodasPaginas() — paginação + cancelamento
    │   ├── auditLog.js        #   registrarLogAuditoria() → POST /log-web
    │   ├── geoIp.js           #   IP do usuário para auditoria
    │   └── usePesquisa.js
    ├── Providers/             # CONTEXTOS GLOBAIS
    │   ├── AuthContext/       #   login, logout, timeout de inatividade
    │   └── selectedModule.jsx #   módulo selecionado
    ├── routes/                # ROTEAMENTO
    │   ├── Routes.jsx         #   RoutesMain (rotas lazy por módulo)
    │   ├── PrivateRoute.jsx
    │   └── administrativoRoutes.js  # mapa URL → componente (experimental)
    ├── pages/                 # PÁGINAS / CONTAINERS DE MÓDULO
    │   ├── Home.jsx           #   login
    │   ├── ModuloTeste.jsx    #   grade de módulos permitidos ao usuário (/modulo)
    │   ├── Permissoes.jsx
    │   └── DashBoard<Modulo>.jsx  # 1 por módulo (Financeiro, Comercial, RH, ...)
    ├── componets/             # COMPONENTES (nome da pasta é "componets", sem "n")
    │   ├── <Modulo>/          #   feature folders por área de negócio
    │   │   ├── Components/Action<Funcionalidade>/ ...
    │   │   └── hooks/         #   hooks/contextos do módulo
    │   ├── Actions/           #   ActionMain (casca padrão das telas)
    │   ├── Buttons/ Inputs/ Select/ TextArea/ Formularios/   # inputs reutilizáveis
    │   ├── Modais/            #   ModalPrincipal + HeaderModal/FooterModal
    │   ├── Tables/ ButtonsTabela/
    │   ├── Header/ Footer/ Sidebar/ HeadTitle/ CardsModulos/
    │   └── Resumo/ ResultadoResumo/
    ├── hooks/                 # HOOKS GLOBAIS (useFetchData, useExportarTabela, ...)
    └── utils/                 # FUNÇÕES PURAS (formatação, máscaras, validações, datas, permissão)
```

Módulos de negócio: Administrativo, Cadastro, Comercial, Compras, ComprasADM, ConferenciaCega, Contabilidade, Etiquetagem, Expedicao, Financeiro, Gerencia, Informatica, Malotes, Markerting, Promocao, ProvisaoFinanceira, RH, Vouchers, ActionPermissoes.

---

## 3. Camadas

```
┌──────────────────────────────────────────────────────────────┐
│ 1. Bootstrap / Providers   main.jsx, App.jsx, Providers/     │
├──────────────────────────────────────────────────────────────┤
│ 2. Roteamento              routes/Routes.jsx (lazy+Suspense) │
├──────────────────────────────────────────────────────────────┤
│ 3. Páginas (containers)    pages/DashBoard<Modulo>.jsx       │
│    layout + menu + switch(componentToShow)                   │
├──────────────────────────────────────────────────────────────┤
│ 4. Features (Actions)      componets/<Modulo>/Components/... │
│    Pesquisa → Lista/Tabela → Modal/Formulário                │
├──────────────────────────────────────────────────────────────┤
│ 5. Lógica de UI            hooks/ (global) e <Modulo>/hooks  │
│    + schema/ (Yup)         React Query, estado da tela       │
├──────────────────────────────────────────────────────────────┤
│ 6. Serviços                services/, *Service.js da feature │
├──────────────────────────────────────────────────────────────┤
│ 7. Acesso HTTP             api/funcRequest.js → api/api.js   │
├──────────────────────────────────────────────────────────────┤
│ 8. Utilitários puros       utils/ (sem React, sem HTTP)      │
├──────────────────────────────────────────────────────────────┤
│ 9. Componentes base (UI)   Buttons, Inputs, Modais, Tables…  │
└──────────────────────────────────────────────────────────────┘
                     ▼ HTTPS (JSON + Bearer JWT)
              API Node — quality-api-homologacao
```

### 3.1 Bootstrap / Providers
[src/main.jsx](src/main.jsx) monta, de fora para dentro:
`StrictMode → QueryClientProvider → BrowserRouter → AuthProvider → App` (+ `ReactQueryDevtools`).
[src/App.jsx](src/App.jsx) carrega o tema PrimeReact e renderiza `RoutesMain`.

### 3.2 Roteamento
[src/routes/Routes.jsx](src/routes/Routes.jsx):
- `/` → `Home` (login, carregado de forma estática).
- `/modulo` → `ModuloTeste`, protegido por `usuarioAutenticado` do `AuthContext`.
- `/DashBoard<Modulo>` → páginas carregadas com `React.lazy` + `<Suspense fallback={<PageLoader/>}>`.
- O roteamento **interno** de cada módulo não usa URL: é feito por `componentToShow` (ver Fluxo).

### 3.3 Páginas (containers de módulo)
Cada `pages/DashBoard<Modulo>.jsx`:
1. Lê `usuario` e `moduloselecionado` do `localStorage`.
2. Busca o menu permitido (`GET /menus-usuario?idUsuario&idModulo`) via React Query.
3. Renderiza `SidebarProvider` + `HeaderMain` + `MenuSidebarAdmin` + `FooterMain`.
4. `handleShowComponent(url)` grava o `menuFilhoSelecionado` (flags `CRIAR`, `ALTERAR`, `VISUALIZAR`, `ADMINISTRADOR`, `N1..N4`) e define `componentToShow`.
5. Um `switch (componentToShow)` escolhe a Action, carregada com `lazy`. As chaves seguem o padrão `"/<modulo>/ActionPesquisa<Nome>"` e coincidem com o campo `URL` do menu vindo da API.

### 3.4 Features (Actions)
Padrão de uma funcionalidade dentro de `componets/<Modulo>/Components/Action<Nome>/`:

| Arquivo | Papel |
|---|---|
| `actionPesquisa<Nome>.jsx` | Tela de filtros (datas, empresa, marca…), dispara a busca; usa `ActionMain` como casca |
| `actionLista<Nome>.jsx` | Tabela de resultados (PrimeReact `DataTable`), exportações (PDF/Excel/print) |
| `action<Nome>Modal.jsx` / `formulario*.jsx` | Cadastro / edição / detalhes |
| `hooks/use<Acao>.jsx` | Lógica da tela: estado, `useQuery` / `useMutation`, handlers |
| `schema/use<Acao>Schema.js` | Validação Yup para React Hook Form |
| `<nome>Service.js` | Funções de busca da feature (montam URL e chamam `services/` ou `api/`) |

Referência do padrão mais organizado: [ActionAdiantamento](src/componets/Financeiro/Components/ActionAdiantamento/) (subpastas `Acompanhar/`, `Pagamento/`, `Cards/`, `hooks/`, `schema/`, `adiantamentoService.js`).
Telas mais antigas (ex.: [actionPesquisaVendasLoja.jsx](src/componets/Financeiro/Components/ActionVendasLoja/actionPesquisaVendasLoja.jsx)) concentram estado, fetch e paginação no próprio componente.

### 3.5 Lógica de UI (hooks)
- Globais em [src/hooks/](src/hooks/): `useFetchData`, `useFetchEmpresas`, `useExportarTabela`, `useAlteracaoPagamento`, `usePagamentoCorrigido`.
- Por módulo: `componets/<Modulo>/hooks/` (ex.: `useContextGlobal` do Comercial reúne marcas, empresas, grupos, grades — queries dependentes com `enabled: !!filtro`).
- Convenção de cache: `staleTime` de 5 min (dados variáveis) a 60 min (listas de apoio); consultas de relatório usam `enabled: false` + `refetch()` ao clicar em Pesquisar.

### 3.6 Serviços
- [paginatedFetch.js](src/services/paginatedFetch.js) — `buscarTodasPaginas(url)`: lê a página 1, calcula `totalPages = ceil(rows / pageSize)`, itera as demais, mostra progresso em SweetAlert e permite cancelar (ESC → `AbortController`), retornando o que já foi carregado.
- [auditLog.js](src/services/auditLog.js) — `registrarLogAuditoria({ idFuncionario, pathFuncao, dados })` → `POST /log-web` com IP.

### 3.7 Acesso HTTP
- [api.js](src/api/api.js): instância axios única (`baseURL`, `timeout: 500000`).
- [funcRequest.js](src/api/funcRequest.js): wrappers `get(endpoint, { signal })`, `post`, `put`, `postFile` (multipart), `deleteRequest`. Anexam `Authorization: Bearer <token do localStorage>` (exceto `post`), fazem `console.error` e relançam o erro.
- Resposta padrão da API: `{ data, rows, page, pageSize }` — os hooks normalmente retornam `response.data`.

### 3.8 Utilitários
[src/utils/](src/utils/) — funções puras: datas (`dataAtual`, `dataFormatada`, `diferenciaDias`), moeda/valores (`formatMoeda`, `mascaraValor`, `toFloat`, `numeroPorExtenso`), documentos (`formatCPF`, `mascaraCNPJ`, `validador-inscricao-estadual`, `isValidEAN13`), feedback (`animationCarregamento`), permissão (`executarComPermissao(permitido, callback)`), arquivos (`gerarArquivoTxt`, `converterFileBase64`), etiquetas (`zplGenerator`, `labelPrinterService`).

### 3.9 Componentes base
`Buttons/` (ButtonType, InputField, InputSelect…), `Inputs/` (InputSelectAction), `Modais/ModalPrincipal` (+ Header/Footer), `Tables/headerTable`, `Actions/actionMain` (casca com título, filtros e botões das telas de pesquisa), `Sidebar/` (`SidebarContext` controla abertura/fechamento e click-outside).

---

## 4. Fluxo

### 4.1 Autenticação e sessão
1. `Home` → `AuthContext.loginSubmit` valida campos → `POST /login`.
2. Sucesso: grava `token` e `usuario` no `localStorage`, seta `usuarioAutenticado`, navega para `/modulo`.
3. Erros tratados por status (401/403, 404, 500, rede) com SweetAlert.
4. Inatividade: listeners (`mousedown`, `keydown`, `scroll`, `touchstart`, `mousemove` com throttle de 5 s) atualizam `ultimoAcesso`; excedido `TEMPO_INATIVIDADE` (5 h) → `handleLogout('inatividade')` limpa o storage e volta para `/`.

### 4.2 Seleção de módulo e menu
1. `/modulo` (`ModuloTeste`) → `GET /menus-usuario?idUsuario` → exibe apenas os módulos permitidos.
2. Clique no card → grava `moduloselecionado` (com `menuPai.menuFilho[]`) e navega para `/<DSMODULO>` (ex.: `/DashBoardFinanceiro`).
3. A sidebar lista os `menuFilho`; clique → `handleShowComponent(URL)` → grava `menuFilhoSelecionado` com as permissões → `switch` renderiza a Action.

### 4.3 Permissões
- Nível 1 — módulos e menus retornados pela API para o usuário.
- Nível 2 — flags do `menuFilhoSelecionado` (`CRIAR`, `ALTERAR`, `VISUALIZAR`, `ADMINISTRADOR`, `N1..N4`).
- Nível 3 — exceções por usuário/menu: `GET /menus-usuario-excecao?idUsuario&idMenuFilho`.
- Na UI: `executarComPermissao(flag, () => acao())` mostra "Acesso Negado" quando não permitido.

### 4.4 Ciclo de uma tela de pesquisa
```
Filtros (useState / RHF)
   → clique "Pesquisar" → refetch() do useQuery (enabled:false)
      → service da feature → buscarTodasPaginas(url) → funcRequest.get → axios → API
      ← dados acumulados (com loading/cancelamento SweetAlert)
   → setTabelaVisivel(true) → actionLista<Nome> (DataTable)
      → ações por linha → Modal → formulário (RHF + Yup)
         → useMutation / post|put → Swal sucesso/erro → refetch da lista
         → (opcional) registrarLogAuditoria
      → exportar (PDF / Excel / CSV / imprimir)
```

---

## 5. Diagramas

### 5.1 Arquitetura (componentes)

```mermaid
flowchart TB
  subgraph Browser["Navegador (SPA — Vite/React 18)"]
    MAIN["main.jsx<br/>QueryClientProvider · BrowserRouter · AuthProvider"]
    APP["App.jsx<br/>Tema PrimeReact"]
    ROUTES["routes/Routes.jsx<br/>lazy + Suspense"]
    HOME["pages/Home<br/>(login)"]
    MOD["pages/ModuloTeste<br/>(/modulo)"]
    DASH["pages/DashBoard&lt;Modulo&gt;<br/>Header · Sidebar · switch(componentToShow)"]
    ACTION["componets/&lt;Modulo&gt;/Components/Action*<br/>Pesquisa → Lista → Modal"]
    HOOKS["hooks/ · &lt;Modulo&gt;/hooks · schema/ (Yup)<br/>React Query"]
    SERV["services/ · *Service.js<br/>paginatedFetch · auditLog"]
    HTTP["api/funcRequest.js → api/api.js<br/>axios + Bearer JWT"]
    UTILS["utils/<br/>formatação · máscaras · permissão · loading"]
    UI["Componentes base<br/>Buttons · Inputs · Modais · Tables"]
    LS[("localStorage<br/>token · usuario · moduloselecionado<br/>menuFilhoSelecionado · ultimoAcesso")]
  end
  API[["API Node<br/>quality-api-homologacao.vercel.app"]]

  MAIN --> APP --> ROUTES
  ROUTES --> HOME & MOD & DASH
  DASH --> ACTION
  ACTION --> HOOKS --> SERV --> HTTP --> API
  ACTION --> UI
  ACTION --> UTILS
  HOOKS --> HTTP
  HOME -. login .-> LS
  MOD -. módulo .-> LS
  DASH -. menu/permissões .-> LS
  HTTP -. token .-> LS
```

### 5.2 Sequência — login até a tela de um módulo

```mermaid
sequenceDiagram
  actor U as Usuário
  participant H as Home / AuthContext
  participant LS as localStorage
  participant M as ModuloTeste
  participant D as DashBoard<Modulo>
  participant A as Action (Pesquisa/Lista)
  participant API as API Node

  U->>H: usuário + senha
  H->>API: POST /login
  API-->>H: { usuario: { token, id, ... } }
  H->>LS: token, usuario
  H->>M: navigate('/modulo')
  M->>API: GET /menus-usuario?idUsuario
  API-->>M: módulos permitidos
  U->>M: escolhe módulo
  M->>LS: moduloselecionado
  M->>D: navigate('/DashBoard<Modulo>')
  U->>D: clica item da sidebar
  D->>LS: menuFilhoSelecionado (CRIAR/ALTERAR/...)
  D->>A: componentToShow → lazy render
  U->>A: filtros + Pesquisar
  A->>API: GET /endpoint?...&page=1..N (Bearer)
  API-->>A: { data, rows, pageSize }
  A-->>U: DataTable + exportações
```

---

## 6. Convenções

- **Nova funcionalidade** em um módulo:
  1. Criar `componets/<Modulo>/Components/Action<Nome>/` com `actionPesquisa<Nome>.jsx`, `actionLista<Nome>.jsx`, modais, `hooks/`, `schema/` e `<nome>Service.js` (seguir ActionAdiantamento).
  2. Registrar o `lazy(...)` e o `case "/<modulo>/ActionPesquisa<Nome>"` em `pages/DashBoard<Modulo>.jsx`.
  3. O mesmo `URL` precisa estar cadastrado como `menuFilho` no banco (tela de Permissões).
- **Nova rota de módulo**: `lazy` em [Routes.jsx](src/routes/Routes.jsx) + `<Route path="/DashBoard<Modulo>">` + ícone em `public/img/icons/` e card em `ModuloTeste`.
- **HTTP**: sempre via `api/funcRequest.js`; nunca instanciar axios na feature. Listagens grandes: `buscarTodasPaginas`.
- **Server state** em React Query (queryKey em array com os filtros: `['endpoint', filtro]`); não duplicar em `useState`.
- **Formulários**: React Hook Form + `yupResolver(schema)`; schema em arquivo próprio.
- **Feedback**: SweetAlert2 (`Swal.fire`) e `animacaoCarregamento` / `fecharAnimacaoCarregamento`.
- **Permissão**: checar flags do `menuFilhoSelecionado` e usar `executarComPermissao`.
- **Exports**: componentes e hooks são *named exports* (o `lazy` usa `.then(m => ({ default: m.Nome }))`).
- **Nomes**: componentes `PascalCase`, arquivos de Action `camelCase` (`actionPesquisaX.jsx`), hooks `useX`.
- **Commits / PR**: prefixos `Feat`, `Fix`, `Refactor`, `Docs`, `Test`, `Style`, `Chore`, `Build` e checklist do [README.md](README.md).

### Pontos de atenção (estado atual)
- A pasta chama-se `componets` (typo histórico) — **não renomear** sem refatorar todos os imports.
- `BASE_URL` está fixa em `api.js` (há `VITE_BASE_URL` comentado) — preferir variável de ambiente.
- Token em `localStorage`; `post()` não envia `Authorization`.
- `PrivateRoute.jsx` não é usado nas rotas; as rotas `/DashBoard*` não checam autenticação no front.
- Arquivos legados/duplicados: `Routess.jsx`, `index copy.jsx`, `SidebarContextCopia.jsx`, `indexcopy.jsx`, `funcoes copy.jsx` — não usar como referência.
- `administrativoRoutes.js` aponta para `../components/...` (caminho inexistente) — experimental.
- Paginação duplicada em telas antigas: ao mexer, migrar para `services/paginatedFetch.js`.

---

## 7. Fontes de boas práticas

Referências que embasam os padrões adotados neste frontend:

| Prática aplicada | Fonte |
|---|---|
| Componentização, estado mínimo, fluxo de dados unidirecional | React Docs — *Thinking in React*: https://react.dev/learn/thinking-in-react |
| Hooks customizados para separar lógica da UI | React Docs — *Reusing Logic with Custom Hooks*: https://react.dev/learn/reusing-logic-with-custom-hooks |
| Evitar efeitos desnecessários / estado derivado | React Docs — *You Might Not Need an Effect*: https://react.dev/learn/you-might-not-need-an-effect |
| Context API para estado global (auth, sidebar) | React Docs — *Passing Data Deeply with Context*: https://react.dev/learn/passing-data-deeply-with-context |
| Code splitting com `lazy` + `Suspense` | React Docs — `lazy`: https://react.dev/reference/react/lazy |
| Server state, cache, `staleTime`, `enabled`, queryKeys | TanStack Query (React Query) docs: https://tanstack.com/query/v3/docs/framework/react/overview |
| Roteamento declarativo v6 | React Router docs: https://reactrouter.com/6.28.0/start/overview |
| Formulários performáticos + schema de validação | React Hook Form: https://react-hook-form.com/docs/useform · Yup: https://github.com/jquense/yup |
| Organização por feature (módulo → feature → hooks/schema/service) | *Bulletproof React* (Alan Alickovic): https://github.com/alan2207/bulletproof-react |
| Colocation (arquivos perto de onde são usados) | Kent C. Dodds — *Colocation*: https://kentcdodds.com/blog/colocation |
| Gerenciamento de estado em React (server vs. UI state) | Kent C. Dodds — *Application State Management with React*: https://kentcdodds.com/blog/application-state-management-with-react |
| Separação Container × Apresentação (páginas × componentes base) | Dan Abramov — *Presentational and Container Components*: https://medium.com/@dan_abramov/smart-and-dumb-components-7ca2f9a7c7d0 |
| Camada única de HTTP (instância axios + wrappers) | Axios docs — *Instance*: https://axios-http.com/docs/instance |
| Cancelamento de requisições | MDN — `AbortController`: https://developer.mozilla.org/docs/Web/API/AbortController · Axios — *Cancellation*: https://axios-http.com/docs/cancellation |
| Build e divisão de chunks (`manualChunks`) | Vite docs — *Building for Production*: https://vitejs.dev/guide/build · Rollup `output.manualChunks`: https://rollupjs.org/configuration-options/#output-manualchunks |
| Variáveis de ambiente no front | Vite — *Env Variables and Modes*: https://vitejs.dev/guide/env-and-mode |
| Regras de hooks e lint | `eslint-plugin-react-hooks`: https://react.dev/reference/rules/rules-of-hooks |
| Padronização de editor | EditorConfig: https://editorconfig.org |
| Mensagens de commit por prefixo | Conventional Commits: https://www.conventionalcommits.org/pt-br/v1.0.0/ |
| Deploy SPA com rewrite | Vercel — *Rewrites*: https://vercel.com/docs/rewrites |
| Segurança do token no cliente | OWASP — *HTML5 Security Cheat Sheet (Local Storage)*: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html |
