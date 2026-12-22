# Levantamento de Requisitos — Pedidos do Compras ADM (legado jQuery × React)

**Origem (legado):** `web/src/componets/Compras/functionPrincipalComprasAdm.js`
**Destino (React):** `web/src/componets/ComprasADM/Components/ActionHome/`
**Escopo:** apenas rotinas que envolvem o pedido. Promoções, distribuição/histórico e cadastro de imagens ficaram fora.
**Situação:** levantamento, sem nenhuma alteração de código.

Legenda de prioridade: **P1** quebra funcionalidade ou gera dado errado · **P2** diverge do legado · **P3** melhoria ou acabamento.
Legenda de status: ☐ pendente.

> Não foram inspecionados: `verificaDadosDoFornecedorSelecionado` (fora do arquivo legado), `useExluirImagemProduto` e os hooks/modal de incluir produto.

---

## 1. Tela principal e filtros

| ID | Pri. | Requisito | Legado | React hoje |
|---|---|---|---|---|
| RF-01 | P2 | Filtrar por **tipo de pedido** | `#tpPedidoPesq` → `tpPedido` | Não existe |
| RF-02 | P2 | Filtrar por **situação SAP** | `#tpsituacao` → `stSituacaoSAP` | Não existe |
| RF-03 | P1 | **Fabricante** e **comprador** devem ir na consulta da lista | `idFabPesquisa`, `idCompradorPesquisa` | Estados existem, mas `fetchListaPedidos` não envia |
| RF-04 | P2 | Fabricante deve ir nos relatórios resumido, detalhado e produtos criados | `idFabPesquisa` nos três | Não enviado |
| RF-05 | P1 | A carga inicial deve usar o período (2 meses) já preenchido | Datas preenchidas antes da consulta | Query `lista-pedidos` com `enabled:true` roda antes do `useEffect` das datas; pode sair com datas vazias |
| RF-06 | P3 | Pesquisar ao apertar **Enter** em nº pedido e datas | `keypress` 13 → `pesq_pedidos` | Não existe |
| RF-07 | P2 | Com nº de pedido informado, enviar `stRelacao=true` e o parâmetro esperado (`idPedido`) | Enviado | Envia `NuPedidoPesquisa`; confirmar o contrato da API |
| RF-08 | P3 | Fornecedor com busca dinâmica por lote e opção de listar só ativos/todos | `montarSelectBuscaDinamicaFornecedores` | `useFetchData` carrega tudo de uma vez |
| RF-09 | P3 | IP do usuário para o log obtido corretamente | `ipwho.is` | `ifconfig.me/ip` devolve texto; `.ip` fica `undefined` e cai no fallback |

---

## 2. Lista de pedidos

### 2.1 Dados e colunas

| ID | Pri. | Requisito |
|---|---|---|
| RF-10 | P1 | O mapeamento `dados` da lista deve manter `IDRESUMOPEDIDO`, `IDANDAMENTO`, `STREATIVADO`, `IDPEDIDOPRIMARIO`, `STPEDIDOPRIMARIO` e `IDPEDIDOSECUNDARIO`. Hoje são descartados. |
| RF-11 | P2 | Coluna Setor: usar um único valor para o ADM (`COMPRASADM`), exibir "COMPRAS ADM" em cinza. Hoje a coluna Setor compara com `'COMPRAS ADM'` e a coluna Status com `'COMPRASADM'`. |
| RF-12 | P2 | Coluna Status: exibir o sufixo `-> PEDIDO PRIMARIO -> {id}` / `-> PEDIDO SECUNDARIO -> {id}` em vermelho. |
| RF-13 | P2 | Coluna Status: manter `PEDIDO CANCELADO -> PEDIDO ATIVO(destino)` e `PEDIDO REATIVADO -> PEDIDO ORIGEM(origem)` (já existem no React). |
| RF-14 | P3 | Manter as cores do status (azul, tomate, vermelho) conforme regra do legado, incluindo o setor COMPRAS. |
| RF-15 | P3 | Manter o rodapé com o total de `VRTOTALLIQUIDO`. Já existe. |

### 2.2 Botões por linha

| Situação | Botões esperados (legado) |
|---|---|
| Qualquer setor | Visualizar, Imprimir com preço, Imprimir sem preço, Imagens dos produtos |
| `COMPRAS` / `CADASTRO` | Somente os quatro básicos |
| `COMPRASADM` + "PEDIDO PARA SER CANCELADO" | + **Enviar Cadastro** + **Cancelar** (somente se `IDPEDIDOPRIMARIO == 0`) |
| `COMPRASADM` + "PEDIDO CANCELADO" | + **Reativar** (somente se `IDPEDIDOPRIMARIO == 0` **e** `STREATIVADO != 'True'`) |
| `COMPRASADM` + demais | + **Enviar Compras** + **Enviar Cadastro** + **Cancelar** |
| Pedido primário/secundário | Só os quatro básicos (secundário remove as ações) |

| ID | Pri. | Requisito |
|---|---|---|
| RF-16 | P1 | Implementar a regra de pedido primário/secundário nos botões (tabela acima). Não existe no React. |
| RF-17 | P2 | No estado "PEDIDO PARA SER CANCELADO", incluir o botão Enviar Cadastro (hoje só há Cancelar). |
| RF-18 | P1 | O botão Reativar deve chamar `handleReativarPedido`. Hoje chama `handleCancelarPedido(row,'False')`. |

### 2.3 Enviar pedido (`useEnviarPedido`)

| ID | Pri. | Requisito |
|---|---|---|
| RF-19 | P1 | Corrigir a assinatura: o botão chama `handleEnviarPedido(IDPEDIDO, 1|4)`, mas o hook espera `row` e ignora o 2º parâmetro. O payload sai com `IDRESUMOPEDIDO` e `IDANDAMENTO` inválidos. |
| RF-20 | P1 | Andamento 1 (Compras): confirmar com "Enviar o Pedido para o Dep. Compras" e pedir o **motivo da devolução** (obrigatório, mínimo 10 caracteres). |
| RF-21 | P1 | Andamento 4 (Cadastro): confirmar com "Enviar o Pedido para o Dep. Cadastros", sem motivo (`TXTOBSDEVPEDIDO = ''`). |
| RF-22 | P2 | Log com `PATHFUNCAO` `COMPRAS ADM/ENVIAR PEDIDO PARA COMPRAS` ou `COMPRAS ADM/ENVIAR PEDIDO PARA CADASTROS` (hoje `CADASTRO/…`). |
| RF-23 | P2 | Só mostrar sucesso quando a API confirmar (`resp.msg`); caso contrário exibir a mensagem de erro de suporte. |
| RF-24 | P3 | Remover do hook o `useQuery` `/financeiro-lista-pedidos`, que usa `row` fora de escopo e não existe no legado. |

### 2.4 Cancelar pedido (`useCancelarPedido`)

| ID | Pri. | Requisito |
|---|---|---|
| RF-25 | P1 | Usar `IDPEDIDO` como `IDRESUMOPEDIDO` (o campo `row.IDRESUMOPEDIDO` não existe no `dados`; `parseInt` resulta em `NaN`). |
| RF-26 | P1 | O Cancelar do estado "PEDIDO PARA SER CANCELADO" deve passar `'True'` (hoje sem status, cai no ramo de ativar: andamento 6, `STCANCELADO` indefinido). |
| RF-27 | P2 | Validar a rota/endpoint: o legado usa `cancelamento-pedido.xsjs`; o React usa `PUT /cancelar-pedido/:id` com `:id` literal. |
| RF-28 | P2 | Payload: `IDRESUMOPEDIDO`, `IDANDAMENTO` (13 cancelar / 6 ativar), `IDRESPCANCELAMENTO`, `DSMOTIVOCANCELAMENTO`, `DTCANCELAMENTO`, `STCANCELADO`. Conferir o formato da data. |
| RF-29 | P2 | Motivo: obrigatório, mínimo 10, máximo 200 caracteres; só letras e números. |
| RF-30 | P3 | Título de confirmação coerente com a ação (hoje diz "Cancelar" também ao ativar). |
| RF-31 | P3 | Exibir loading "Cancelando Pedido, aguarde…". |
| RF-32 | P2 | Log de auditoria como array de um objeto (padrão do legado) e `PATHFUNCAO` `COMPRASADM/CANCELAR PEDIDO`. |
| RF-33 | P3 | Conferir a versão do SweetAlert2: `type` e `onOpen` são opções antigas (hoje `icon` e `didOpen`). |

### 2.5 Reativar pedido (`useReativarPedido`)

| ID | Pri. | Requisito |
|---|---|---|
| RF-34 | P1 | Conectar o hook ao botão Reativar (RF-18) e usar `IDPEDIDO` como `IDRESUMOPEDIDO`. |
| RF-35 | P2 | Payload: `IDRESUMOPEDIDO`, `IDRESPREATIVACAO`, `TXTMOTIVOREATIVACAO` (maiúsculo, mínimo 10, máximo 200). |
| RF-36 | P2 | Validar a rota: o legado usa `ativar-pedido.xsjs`; o React usa `/reativar-pedido/:id`. |
| RF-37 | P3 | Confirmação com o nº do pedido e loading "Reativando Pedido, aguarde…". |

### 2.6 Permissões

| ID | Pri. | Requisito |
|---|---|---|
| RF-38 | P3 | A checagem `optionsModulos[0]?.ALTERAR == 'False'` é nova (não existe no legado). Confirmar com o negócio se deve valer para enviar, cancelar e reativar. Se `optionsModulos` vier vazio, hoje a ação é liberada. |

### 2.7 Exportações da lista

| ID | Pri. | Requisito |
|---|---|---|
| RF-39 | P1 | PDF: Setor e Status não podem ficar em branco para valores fora de uma lista fixa (hoje `PEDIDO FINALIZADO`, `PEDIDO PARA SER CANCELADO` e `COMPRASADM` saem vazios). |
| RF-40 | P2 | PDF: Situação deve usar `STMIGRADOSAP !== 'True'` (hoje `== null`). |
| RF-41 | P1 | Excel: alinhar colunas e cabeçalho (hoje as colunas seguem a ordem das chaves do objeto e o cabeçalho não bate). |
| RF-42 | P2 | Excel: data `yyyy-mm-dd`, valor numérico, texto sem HTML (como no legado). |
| RF-43 | P3 | Avaliar botão CSV (o legado oferece CSV nos relatórios). |

### 2.8 Imagens dos produtos do pedido

| ID | Pri. | Requisito |
|---|---|---|
| RF-44 | P2 | Botão "Detalhar Produtos da Imagem": implementar o `onClick` (hoje comentado). Deve listar os produtos vinculados (código de barras, nome) como no legado. |
| RF-45 | P2 | Permitir cancelar o vínculo produto×imagem (`atualiza_produtosimagem`, `STATIVO`). |
| RF-46 | P2 | Cancelar a imagem (`atualiza_imagem`, `STATIVO`) com confirmação. |
| RF-47 | P3 | Abrir o modal mesmo quando não houver imagens (hoje exibe erro). |
| RF-48 | P3 | Revisar o painel lateral que sempre mostra a 1ª imagem ampliada (não existe no legado). |

---

## 3. Visualização do pedido

| ID | Pri. | Requisito |
|---|---|---|
| RF-49 | P1 | Reativar o botão **Voltar** (hoje comentado; `handleReturn` não é usado). Sem ele a tela fica sem retorno à lista. |
| RF-50 | P2 | Definir o escopo da tela: o legado é **somente leitura**. Decidir se o React mantém incluir/salvar/fechar/clonar (herdados do módulo Compras, hoje todos comentados) ou remove essa lógica. |
| RF-51 | P2 | Coluna Opções dos itens: o legado mostra só o cadeado desabilitado ("Item não pode ser alterado ou cancelado"). O React tem editar e cancelar item. Decidir se isso entra no ADM. |
| RF-52 | P1 | Se mantido (RF-51): corrigir `useProdutoPedido`. O `Swal.fire` de confirmação não é aguardado (o PUT sai sem confirmar); `status` vira `window.status`; usa `row.IDDETALHEPEDIDO` mas a linha traz `IDDETPEDIDO`. |
| RF-53 | P1 | Exportar PDF e Excel dos itens: `dados` não está definido em `ActionVisualizar/actionListaPedidos.jsx`. As duas exportações dão erro. |
| RF-54 | P2 | Cards Valor Bruto, Valor Líquido e Qtd: o legado soma os itens; o React usa o cabeçalho. Definir a fonte correta. |
| RF-55 | P2 | Descontos I/II/III e comissão: o legado zera após carregar os itens; o React exibe o valor do cabeçalho, e a comissão nunca é preenchida. Definir o comportamento. |
| RF-56 | P2 | Exibir **Total de itens** e **Qtd de produtos** do cabeçalho (`NUTOTALITENS`, `QTDTOTPRODUTOS`). |
| RF-57 | P2 | Marca: o valor do select deve ser `IDSUBGRUPOPEDIDO` (hoje `NOFANTASIA`). |
| RF-58 | P3 | Corrigir o typo `IDPEDIDIO` → `IDPEDIDO` em `setIdResumoPedido`. |
| RF-59 | P2 | Fornecedor: exibir dados e pendências do fornecedor (legado `verificaDadosDoFornecedorSelecionado(false)`; o hook já calcula `pendenciasFornecedor`, a tela não usa). Confirmar o comportamento na função original. |
| RF-60 | P3 | Pedido por intermediário: checkbox desabilitado e marcado quando `IDPEDIDOPRIMARIO > 0` ou `STPEDIDOPRIMARIO`. Já existe. |

---

## 4. Impressão do pedido (com e sem preço de venda)

| ID | Pri. | Requisito |
|---|---|---|
| RF-61 | P2 | Cabeçalho da coluna **Tecido/Caixas**: mostrar "Caixas" quando o tipo for CALCADOS (hoje fixo "Tecido" em `actionListaDetalhe.jsx` e `actionListaDetalheSempreco.jsx`). |
| RF-62 | P2 | Critério de CALCADOS: o legado usa `MODPEDIDO` do cabeçalho; o React usa `DSCATEGORIAPEDIDO` do item. Alinhar. |
| RF-63 | P2 | Confirmar que `/listaDetalhePedidos` retorna `detpedido` + `detalhegrade` (equivalente a `lista_detalhepedidosgrade`). |
| RF-64 | P3 | Qtd e Qtd Total como inteiro (`maskValorEmInteiro`). |
| RF-65 | P2 | `CONTATOS` pode vir vazio ou nulo; evitar `.map` direto. |
| RF-66 | P3 | Confirmar os caminhos dos logos (`../img/…`) em produção. |
| RF-67 | P3 | A impressão não deve sobrescrever o estado `dadosDetalhePedido` usado pela visualização. |
| RF-68 | P3 | Manter a pergunta "Este pedido é para o Outlet Família?" (Sim/Não imprimem; fechar cancela). Já existe. |

---

## 5. Relatórios

### 5.1 Resumido

| ID | Pri. | Requisito |
|---|---|---|
| RF-69 | P1 | O relatório não pode vir vazio: `dadosPedidoResumido` nunca é preenchido. Carregar os dados do endpoint de lista com os filtros (incluindo fabricante). |
| RF-70 | P3 | Remover o `useEffect` que soma `pedido.quantidade` (campo inexistente). |
| RF-71 | P2 | Data apenas `dd/mm/aaaa` (legado corta em espaço). |
| RF-72 | P3 | Regras de cor de setor/status conforme legado: COMPRASADM com setor vermelho e status verde; CADASTRO com status vazio. |
| RF-73 | P3 | Avaliar botão CSV. |

### 5.2 Detalhado

| ID | Pri. | Requisito |
|---|---|---|
| RF-74 | P1 | PDF: a tabela tem 11 colunas no cabeçalho e 10 no corpo (falta QTD Produto). |
| RF-75 | P2 | "% Lucro" por linha e "% Total Lucro" formatados com 2 casas. |
| RF-76 | P2 | Enviar fabricante na consulta (RF-04). |
| RF-77 | P3 | Avaliar botão CSV. |

### 5.3 Produtos criados

| ID | Pri. | Requisito |
|---|---|---|
| RF-78 | P2 | Alinhar a consulta com o legado: `iResPedido`, fornecedor, fabricante, marca e período (hoje só datas). Confirmar o endpoint (`api/cadastro/cadastrar-produto-pedido`). |
| RF-79 | P3 | Coluna "Total Venda" exibe `VRTOTALCUSTO`. Confirmar com o negócio qual é o campo correto (o legado faz igual). |
| RF-80 | P3 | Título da tela hoje diz "Lista de Pedidos Por Período"; trocar para "Produtos Criados". |

---

## 6. Resumo por prioridade

**P1 (corrigir primeiro):** RF-03, RF-05, RF-10, RF-16, RF-18, RF-19, RF-20, RF-21, RF-25, RF-26, RF-34, RF-39, RF-41, RF-49, RF-52, RF-53, RF-69, RF-74.

**P2:** RF-01, RF-02, RF-04, RF-07, RF-11, RF-12, RF-17, RF-22, RF-23, RF-27 a RF-29, RF-32, RF-35, RF-36, RF-40, RF-42, RF-44 a RF-46, RF-50, RF-51, RF-54 a RF-57, RF-59, RF-61 a RF-63, RF-65, RF-71, RF-75, RF-76, RF-78.

**P3:** demais itens.

## 7. Decisões que dependem do negócio

1. A visualização no ADM continua somente leitura, ou o editar/cancelar item do React entra no escopo? (RF-50, RF-51)
2. Descontos e comissão: zerar como no legado ou exibir o valor do cabeçalho? (RF-55)
3. Cards de totais: somar itens ou usar o cabeçalho? (RF-54)
4. A permissão `ALTERAR` deve bloquear enviar, cancelar e reativar? (RF-38)
5. A coluna "Total Venda" de Produtos Criados deve ser custo ou venda? (RF-79)
6. Confirmar com a API os endpoints de cancelar e reativar. (RF-27, RF-36)

Faças essas alterações, que você levantou, pense como
um programador Reactjs Senior, faça reaproveitamento do código.
---

## 8. Status das correções (aplicadas)

**Regra seguida:** as rotas do Node não foram alteradas. O React consome o Node (`api/`), que consome as rotas `.xsjs` do legado. Onde o React chamava uma rota inexistente no Node, o front passou a chamar a rota que já existe.

**Corrigido:** RF-03, RF-04 (fabricante no relatório detalhado só chega ao `.xsjs` se o controller do Node repassar), RF-05, RF-10, RF-11, RF-12, RF-16 a RF-22, RF-24 a RF-26, RF-28 a RF-37, RF-39 a RF-42, RF-44 a RF-47, RF-49, RF-52 a RF-54, RF-55 (seguindo o legado), RF-57, RF-58, RF-61 a RF-63, RF-65, RF-69 a RF-71, RF-74, RF-75, RF-78, e RF-01, RF-02, RF-06, RF-07, RF-09.

**Correções de rota/parâmetro feitas no front (rota do Node já existente):**
- Enviar pedido: `/atualizacao-andamento-pedido` não existe no Node; passou a `PUT /andamento-pedido/:id`.
- Relatório detalhado: `/lista-pedidosDetalhado` passou a `/listaPedidosDetalhado`.
- Produtos criados: passou a enviar `NuPedidoPesquisa`, `idFornecedorPesquisa`, `idMarcaPesquisa`, `idFabPesquisa`.
- Lista de pedidos: passou a enviar `idFabPesquisa`, `idCompradorPesquisa`, `tpPedido`, `stSituacaoSAP` e `stRelacao`.

**Não alterado (decisão ou fora do escopo):**
- RF-23: a API devolve `200` com o corpo do serviço; o front trata erro HTTP, não valida `resp.msg`.
- RF-38: a checagem de permissão `ALTERAR` foi mantida.
- RF-43, RF-73, RF-77: botão CSV.
- RF-48: painel lateral com a 1ª imagem ampliada mantido.
- RF-50, RF-51: edição e cancelamento de item na visualização foram mantidos; só corrigidos os erros.
- RF-56: o `ActionMainNovoPedido` é compartilhado entre módulos e não tem os campos de total de itens. Os cards já mostram a Qtd.
- RF-59: `verificaDadosDoFornecedorSelecionado` fica em outro arquivo do legado.
- RF-60, RF-66, RF-67, RF-72, RF-79, RF-80: sem alteração.
- Fabricante no relatório detalhado: o controller `getListaPedidosDetalhado` do Node não repassa `idFabPesquisa` ao `.xsjs`.
- Erros preexistentes (variáveis indefinidas) em `useIncluirProduto.jsx` e `useIncluirProdutoPedido.jsx`, fora do fluxo do ADM legado.

### 8.1 Atualização (segunda rodada, legado como regra)

- **RF-04 / fabricante no detalhado:** o controller do Node lê `idFabricante`; o React passou a enviar esse nome.
- **RF-43, RF-73, RF-77 (CSV):** botão CSV nos relatórios Resumido, Detalhado e Produtos Criados (`utils/exportarCsv.js`).
- **Relatório Detalhado e Produtos Criados:** PDF, Excel e CSV com as mesmas colunas do legado (14 e 13 colunas, alinhadas ao cabeçalho).
- **RF-50, RF-51:** visualização somente leitura como no legado. Removidos o modal de incluir produto e os botões editar/cancelar item; a coluna Opções mostra só o cadeado.
- **RF-56:** campos "Total de Itens" e "Qtd de Produtos" na visualização (props opcionais no `ActionMainNovoPedido`, sem efeito nos outros módulos).
- **RF-59:** painel "PENDÊNCIAS" com fornecedor inativo no SAP (`STATIVOSAP != 'Y'`) e fornecedor sem vínculo com fabricante (`VINCFABRICANTE`).
- **RF-48:** removido o painel lateral com a imagem ampliada do modal de imagens.
- **RF-80:** título da tela Produtos Criados.
- **Mantido por decisão de plataforma:** a checagem de permissão `ALTERAR` (flags do `menuFilhoSelecionado`, conforme o CLAUDE.md do projeto).

já fiz o teste em tela para envia para o compras e para o cadastro e tudo foi corretamente testado