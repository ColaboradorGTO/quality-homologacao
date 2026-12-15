# Comparação Pedido de Compras: legado (`functionPrincipalCompras.js`) × React

Escopo: só o fluxo de **Pedido** do módulo Compras: pesquisa e lista, abrir/visualizar, cabeçalho (incluir, salvar, clonar, clonar cabeçalho, fechar), fornecedor, itens (incluir, editar, cancelar/ativar) e cancelar/ativar pedido.

Legado: `web/src/componets/Compras/Components/ActionHome/functionPrincipalCompras.js`
Pasta React: `web/src/componets/Compras/Components/`

## Status das correções (14/12/2026)

**Corrigido:**

- **C1:** `handleFecharPedido` refeito como no legado (`fechar_pedido`), sem a função inexistente.
- **C2:**
  - A pesquisa envia fornecedor, marca, fabricante, comprador, nº do pedido, `pageSize=500` e `stRelacao`.
  - A API (`getListaPedidos`) aceita os nomes da API e os do legado, e repassa `pageSize`, `page`, `tpPedido` e `stRelacao`.
- **C3:** o status SAP e o vínculo com fabricante são lidos do objeto do fornecedor. A verificação também:
  - reseta o rascunho e as pendências;
  - é chamada ao abrir o pedido e ao trocar o fornecedor.
- **C4:**
  - "Carregar do último pedido?" segue o legado: preenche só campos não vazios mais os descontos e nunca mexe no ID.
  - "Não" busca os dados padrão do fornecedor.
- **C5/C6:** um único `montarPayloadCabecalhoPedido` com OBS na ordem certa e conversão pt-BR (`numeroPtBr`). Usado por incluir, salvar e fechar no Editar; payloads corrigidos também nos hooks de Novo e Visualizar.
- **C7:** validação do cabeçalho com todos os campos do legado; a marca invertida foi corrigida nos 3 hooks.
- **C8:** a marca vem de `IDSUBGRUPOPEDIDO`.
- **C9:**
  - O cabeçalho trava (secundário, migrado SAP, cancelado, andamento ∉ {1, 15}).
  - Os botões seguem `retornoVisualizarPedido`.
  - O checkbox também é desabilitado quando o pedido está cancelado e passou a alternar.
- **C10:** `STPEDIDOPORINTEMEDIARIO` usa `checkboxIntermediario.checked`, tanto no editar quanto no incluir item.
- **Seção 3:**
  - vendedor e e-mail vêm do pedido;
  - descontos e comissão são zerados após carregar os itens (como o legado);
  - os selects guardam `{value, label}`;
  - as datas editadas vão no payload.
- **Seção 7:**
  - salvar recarrega o pedido (`visualizarPedido`);
  - IDANDAMENTO tem fallback 1;
  - textos e log iguais ao legado.
- **Seção 8:**
  - clonar pedido segue o legado;
  - `1 || 0` corrigido;
  - `await Swal.fire` corrigido;
  - clonar cabeçalho limpa os itens e segue a regra de botões.
- **Seção 10:** textos, log, `IDRESPCANCELAMENTO` numérico e recarga com `somenteGradeAtiva=True`.
- **Lista principal:** a cor do status segue o legado para setores ≠ COMPRAS/COMPRASADM.
- **API:** `POST /pedido` agora repassa `STPEDIDOPORINTEMEDIARIO` (antes era descartado).
- **Bugs que já existiam** (`ReferenceError`) nos hooks de Novo e Visualizar:
  - `isUpdate` no `catch`;
  - `formatarDataParaInput`, `setCheckboxIntermediario`, `setDadosDetalhePedido` e `setDadosProdutosPedido` inexistentes;
  - `response` indefinido.

**Pendente / não alterado:**

- Filtros **Tipo Pedido** e **Situação SAP** na pesquisa e pesquisa com Enter. Dependem de novos campos no `ActionMain`, que é compartilhado.
- `useFecharPedido.jsx` e `useClonarCabecalhoPedido.jsx` (código morto) **não foram apagados**. Excluir manualmente.
- Itens da seção 13 (ainda não comparados).
- **Deploy da API necessário:** `getListaPedidos`, `postPedido` e os campos IPI/Encargos do item.

**Severidade**
- **Crítico:** quebra o fluxo ou grava dado errado no banco.
- **Alto:** regra de negócio diferente do legado.
- **Médio:** comportamento/UX diferente, sem corromper dado.
- **Baixo:** textos, logs, mensagens.

---

## Resumo dos críticos

| # | Onde | Problema |
|---|---|---|
| C1 | Fechar pedido (Editar) | `validarSePedidoValidoParaFechar` **não existe** no hook de Compras. A chamada lança `ReferenceError`, cai no `catch` e o pedido **nunca fecha** ("Erro ao tentar Fechar o pedido"). |
| C2 | Pesquisa de pedidos | Os nomes dos parâmetros não batem com a API (`idFornPesquisa`, `idMarcaPesquisa`, `NuPedidoPesquisa` × `idFornecedor`, `idMarca`, `idPedido`). Os filtros de fornecedor, marca e nº do pedido são ignorados. |
| C3 | Fornecedor | `titleOption` lê `fornecedorAtivo?.STATIVOSAP` de uma string. Todo fornecedor aparece como "Inativo no SAP", então **todo pedido vira rascunho**. |
| C4 | "Carregar do último pedido?" | `retornoDadosDoFonecedoNoPedido` copia `IDPEDIDO`, andamento, datas, comprador e `stPedidoPrimario` do pedido antigo para o atual. |
| C5 | Payload do cabeçalho (incluir/salvar/clonar cabeçalho) | `OBSPEDIDO` e `OBSPEDIDO2` estão **invertidos**. |
| C6 | Payload do cabeçalho (incluir/salvar) | Descontos, comissão e total líquido usam `parseFloat` em texto pt-BR: `"10,50"` vira `10` e `"1.234,56"` vira `1.234`. |
| C7 | Validação do cabeçalho | `if (marcaSelecionada)` está invertido e bloqueia justamente quando há marca selecionada. |
| C8 | Abrir pedido | A marca só é resolvida para TO. Para MG/YO/FC o ID é comparado com o nome e a marca fica `null`. |
| C9 | Abrir pedido | `camposHabilitados` é calculado mas não é repassado. O cabeçalho fica sempre editável, mesmo em pedido cancelado, finalizado, secundário ou migrado SAP. |
| C10 | Editar item | `STPEDIDOPORINTEMEDIARIO` recebe o objeto `checkboxIntermediario` e **sempre envia `'True'`**. |

---

## 1. Pesquisa e lista de pedidos

Legado: `pesq_pedidos` / `retornoListaPedidos`
React: `ActionHome/actionPesquisaHome.jsx`, `ActionHome/actionListaPedidos.jsx`, API `getListaPedidos`

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | Parâmetros `idFornPesquisa`, `idMarcaPesquisa` e `NuPedidoPesquisa` não são lidos pela API, que espera `idFornecedor`, `idMarca` e `idPedido`. | Alinhar os nomes no front ou na API. |
| Alto | Fabricante e comprador são selecionados na tela mas não vão na requisição. | Incluir na URL. |
| Alto | Filtros **Tipo Pedido** (`tpPedido`) e **Situação SAP** (`stSituacaoSAP`) não existem no React. | Criar os campos e repassá-los. |
| Médio | A API não repassa `pageSize` nem `stRelacao`. O legado usa `pageSize=500` e `stRelacao=true` quando há nº de pedido. | Repassar na API. |
| Médio | A queryKey `['lista-pedidos']` não inclui os filtros, então o cache serve resultado de outro filtro. | `['lista-pedidos', filtros]`. |
| Baixo | Não pesquisa ao pressionar Enter. | `onKeyDown` nos inputs. |
| Médio | Cor e texto do status: para setores diferentes de COMPRAS/COMPRASADM, o legado mostra "PRODUTOS/INCLUSÃO FINALIZADA" em preto. O React faz isso só para CADASTRO. | Usar a mesma regra do legado. |
| Baixo | O React exige a permissão `ALTERAR` para cancelar/ativar; o legado não exige. | Decidir e documentar (diferença intencional?). |
| Médio | O React pergunta "Outlet Família?" antes de imprimir. Ainda não foi conferido com `Imprimir_Pedido`. | Validar. |

## 2. Cancelar / ativar pedido

React: `ActionHome/hook/useAtivaCancelar.jsx`
Equivalente ao legado. Só mudam o texto da mensagem de erro e o do log (**Baixo**).

## 3. Abrir / visualizar pedido

Legado: `visualizarPedido` / `retornoVisualizarPedido` / `retornoDetalhesPedido`
React: `ActionHome/ActionEditarPedido/actionEditarPedido.jsx` + hook `IncluirProdutoPedido/hooks/useIncluirProdutoPedido.jsx`

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | Marca: só resolve 'TO' → 1. Para MG/YO/FC compara `IDGRUPOEMPRESARIAL` (ID) com nomes como 'MG - MAGAZINE'. | Usar `IDSUBGRUPOPEDIDO`, como o legado. |
| Crítico | O travamento do cabeçalho não é aplicado: `camposHabilitados` não é passado ao `ActionMainNovoPedido`. O legado desabilita o cabeçalho se o pedido é secundário, migrado SAP, cancelado ou tem andamento ∉ {1, 15}. | Repassar a prop e aplicar `disabled`. |
| Alto | Pedido migrado SAP: o React ainda exibe Salvar, Incluir e Fechar. | Ocultar como o legado. |
| Médio | Botão Clonar: o React tem uma regra extra de migradoSap. A comparação de andamento no legado usa `!==` com número e pode se comportar diferente. | Confirmar a regra desejada. |
| Médio | Setor COMPRAS com andamento ≠ 1/15: o legado mantém Incluir/Fechar visíveis; o React oculta. | Confirmar com o negócio. |
| Alto | Checkbox intermediário: o legado também o desabilita quando o pedido está cancelado. No React o checkbox lê `checkboxIntermediario.checked`, mas o `onChange` altera `checked`, então ele **não alterna**. | Usar uma única fonte de estado. |
| Médio | Vendedor/e-mail: o React prefere `NOREPRESETANTE`/`EEMAIL` do fornecedor ao `NOVENDEDOR`/`EEMAILVENDEDOR` do pedido. | Priorizar os dados do pedido. |
| Médio | Comissão nunca é preenchida ao abrir. | Preencher com `PERCCOMISSAO`. |
| Alto | Após carregar os itens, o legado zera descontos e comissão do cabeçalho (`retornoDetalhesPedido`, ~linha 2511); o React mantém os valores do banco. | Confirmar a regra e replicar. |
| Médio | O efeito do hook seta `obsInterna = OBSPEDIDO` (invertido). Hoje o efeito do componente sobrescreve com o valor certo, mas é frágil. | Corrigir no hook. |
| — | Totais (bruto = líquido = Σ `VRTOTALDETALHEPEDIDO`): **iguais**. | — |

## 4. Fornecedor no cabeçalho

Legado: `verificaDadosDoFornecedorSelecionado`

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | `titleOption` lê `STATIVOSAP` de uma string, então todo fornecedor é tratado como inativo no SAP e `stRascunho = 'True'`. | Buscar o objeto do fornecedor na lista. |
| Alto | O legado reseta `stRascunho = 'False'` e limpa as pendências antes de checar; o React não reseta. | Resetar no início. |
| Médio | O legado só mostra o painel de pendências e o Swal com andamento 1/15. O React também mostra quando não há andamento. | Mesma condição. |
| Crítico | "Carregar do último pedido?": o React copia `IDPEDIDO`, andamento, datas, comprador e `stPedidoPrimario` do pedido anterior, sobrescreve campos com vazio e não preenche os descontos. O legado só preenche valores não vazios mais os descontos, e nunca mexe no ID. | Copiar somente os campos comerciais não vazios. |
| Alto | Resposta "Não": o legado carrega os padrões de `fornecedor.xsjs?idFornecedor`. O React refaz `/lista-pedidos?idFornecedor` nos dois casos. Além disso, o legado busca o último pedido com `pageSize=1&idFornPesquisa`. | Separar os dois caminhos. |

## 5. Validação do cabeçalho

Legado: `validarCamposCabecalhoPedido`
React: `validarCamposCabecalhoPedido` no hook Editar

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | `if (marcaSelecionada)` invertido. | `if (!marcaSelecionada)`. |
| Alto | O legado valida **todos** os inputs do cabeçalho, exceto obs, descontos, líquido, comissão e e-mail. O React valida só 5 (comprador, marca, tipo, condição, fornecedor). | Validar também datas, fiscal, enviar, transportadora, frete e vendedor. |
| Baixo | A mensagem do tipo de pedido diz "Tipo Fiscal". | Corrigir o texto. |

## 6. Incluir produto no pedido (botão Incluir do cabeçalho)

Legado: `modal_incluir_produto_pedido` (linha 2844) / `exibirModalAdicionarProduto`
React: `handleIncluir` (hook Editar, linha 1003)

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | `OBSPEDIDO: obsInterna` / `OBSPEDIDO2: obsFornecedor`. No legado `OBSPEDIDO` = obs do **fornecedor** e `OBSPEDIDO2` = obs **interna**. | Trocar. |
| Crítico | `parseFloat(desconto1/2/3, comissao, totalLiq)` sobre texto pt-BR. | Usar `toFloat`, como o `handleFecharPedido` já faz. |
| Alto | `IDGRUPOEMPRESARIAL`/`IDSUBGRUPOEMPRESARIAL` caem no item do detalhe quando a marca está vazia (efeito do C8). O legado sempre usa a marca selecionada. | Usar só a marca. |
| Médio | Após o POST, `handleIncluir` lê `response[0]?.IDRESUMOPEDIDO`, enquanto `handleSalvarPedido` lê `response.data[0]`. Um dos dois está errado. | Padronizar conforme o retorno de `post`. |
| Médio | O legado remove o `onchange` do fornecedor após criar o pedido e recarrega o cabeçalho com `retornoVisualizarPedido`. O React só grava `dadosCabecalhoClonado`. | Recarregar o pedido inteiro. |
| Médio | Título da modal: o legado mostra REPOSIÇÃO/NOVOS a partir do `STREPOSICAO` do último pedido e trava `streposicao` quando ele vem preenchido. | Conferir na modal de inclusão. |
| Baixo | O React grava um log 'COMPRAS / INCLUIR PRODUTO NO PEDIDO'; o legado não grava. | Opcional. |

## 7. Salvar cabeçalho

Legado: `salvar_pedido` (linha 2792)
React: `handleSalvarPedido` (linha 1148)

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | OBS invertidas e `parseFloat` em texto pt-BR (mesmos problemas da seção 6). | Igual à seção 6. |
| Médio | `IDANDAMENTO: parseFloat(idAndamento)` pode virar `NaN`; o legado usa `|| 1`. | `parseFloat(idAndamento) \|\| 1`. |
| Médio | `IDFORNECEDOR: String(...)` pode enviar `"undefined"`. | Enviar o valor puro. |
| Médio | Após salvar, o legado chama `visualizarPedido(id)`, que recarrega a tela inteira (travas e botões). O React só atualiza a lista de produtos. | Recarregar o cabeçalho também. |
| Baixo | Texto do log: 'COMPRAS / SALVAR CABEÇALHO DO PEDIDO' × 'COMPRAS/SALVAR CABECALHO PEDIDO'. | Igualar, se houver relatório de log. |

## 8. Clonar pedido / clonar cabeçalho

Legado: `Clonar_Pedido` (linha 5664) / `montarPayloadCabecalhoPedidoClonar` (linha 5593) / `clonarCabecalho`
React: `handleClonarPedido`, `clonarCabecalho`, `handleClonarCabecalhoPedido`

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Médio | O legado envia um **array** `[{IDRESUMOPEDIDOCLONAR, IDRESPCADASTRO}]`; o React envia um objeto. | Conferir o schema da API `/clonar-pedido`. |
| Alto | Clonar cabeçalho: `idResumoPedidoPrimario = 1 \|\| 0` vale sempre 1. | Ler o valor real. |
| Alto | Clonar cabeçalho: `Swal.fire` sem `await`, então `isConfirmed` é sempre `undefined` e `checked` vira sempre false. | `await Swal.fire(...)`. |
| Crítico | Clonar cabeçalho envia descontos e OBS invertidos. | Ver seção 6. |
| Médio | Botões após clonar o cabeçalho: o legado mostra Incluir + Salvar e oculta Fechar, Clonar e Novo. O React faz diferente. | Igualar. |
| Baixo | Textos: 'Pedido Clonado Com Sucesso!' e 'COMPRAS/CLONAR PEDIDO' (o React usa 'COMPRAS /CLONAR PEDIDO'). | Igualar. |

## 9. Fechar pedido

Legado: `fechar_pedido` (linha 1891) / `montarPayloadoFecharPedido` (linha 1829)
React: `handleFecharPedido` (linha 1372)

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Crítico | `validarSePedidoValidoParaFechar()` não está definida no hook de Compras (só existe no módulo Cadastro), então dá `ReferenceError` e o pedido nunca fecha. O legado de Compras **não** tem essa validação. | Remover a chamada (como no legado) ou implementá-la. |
| Médio | `if (!camposValidos) return;` não fecha o Swal de loading. | `Swal.close()` antes do return. |
| Crítico | OBS invertidas no payload. | Trocar. |
| Baixo | `ActionNovoPedido/hooks/useFecharPedido.jsx` é **código morto** com bugs (marca invertida, `IDGRUPOEMPRESARIAL: ''`, OBS invertidas, `post` em vez de `put`). | Excluir. |
| — | Validação de itens, bloqueio de rascunho, `IDANDAMENTO 6`, log e redirect: **iguais**. | — |

## 10. Itens do pedido: cancelar / ativar produto

Legado: `modal_Cancelar_Produto_Pedido` (linha 1952)
React: `ActionHome/ActionEditarPedido/hook/useProdutoPedido.jsx`

| Sev. | Diferença | Correção sugerida |
|---|---|---|
| Alto | O texto gravado ao ativar é 'COMPRAS/CANCELAR PRODUTO DO PEDIDO'; o legado grava 'PRODUTO ATIVADO PELO COMPRADOR'. | Corrigir. |
| Médio | `textoFuncao` do log: 'COMPRAS/CANCELAR PEDIDO' / 'ATIVAR PEDIDO'. O legado usa 'COMPRAS/CANCELAR PRODUTO DO PEDIDO' e 'COMPRAS/ATIVAR PRODUTO DO PEDIDO'. | Corrigir. |
| Baixo | Mensagens falam de "Pedido" em vez de "Produto do Pedido: X". | Corrigir textos. |
| Médio | Após a alteração, o legado recarrega com `somenteGradeAtiva=True`; o React recarrega sem esse parâmetro. | Adicionar o parâmetro. |
| Baixo | `IDRESPCANCELAMENTO` é enviado como String. | Conferir o schema. |

## 11. Itens do pedido: editar item (modal)

Legado: `exibirModalEditarItemPedido` / `retornoEditarItemPedido`
React: `EditarProdutoPedido/hooks/useIncluirProduto.jsx`

**Já corrigido nesta revisão:**
- Origem do item (`dadosDetalheGradePedido`).
- Preenchimento da modal.
- Grade.
- Travas de reposição e transformado.
- Validações.
- Payload.
- Campos IPI/Encargos (front + API; **a API precisa de deploy**).

| Sev. | Diferença pendente | Correção sugerida |
|---|---|---|
| Crítico | `STPEDIDOPORINTEMEDIARIO: checkboxIntermediario ? 'True' : 'False'` sempre resulta em `'True'`, porque a variável é um objeto. | Usar `checkboxIntermediario?.checked`. |

## 12. Estrutura / dívida técnica — RESOLVIDO (14/12/2026)

Antes, a lógica do cabeçalho do pedido estava copiada em 4 hooks grandes (cerca de 5.800 linhas no total), e havia mais 2 hooks sem uso. Cada correção precisava ser repetida em cada cópia, e as telas já se comportavam de formas diferentes.

Como ficou:

| Camada | Arquivo | O que faz |
|---|---|---|
| Serviço | `componets/Compras/pedidoService.js` | Funções puras: `montarPayloadCabecalhoPedido`, `camposCabecalhoNaoPreenchidos`, `calcularEstadoTelaPedido` (botões, travas e checkbox do legado), conversões. Chamadas HTTP do pedido: buscar, criar, atualizar, finalizar, clonar e log. |
| Hook | `componets/Compras/hooks/usePedidoCompras.jsx` | Estado do cabeçalho e as ações: incluir, salvar, clonar, clonar cabeçalho, fechar e verificar fornecedor. Calcula o título, os botões e as travas a partir do pedido aberto. |
| Telas | `actionEditarPedido.jsx`, `actionVisualizarPedido.jsx`, `actionPesquisaNovoPedido.jsx` | Só exibem os dados. Não repetem mais a regra de botões nem o preenchimento dos campos. |

Parâmetros do hook:
- `novoPedido: true` (tela Novo Pedido): começa com o cabeçalho em branco, os campos liberados e o título "Novo Pedido".
- `setDadosVisualizarPedido` e `setDadosDetalhePedido` são opcionais. Sem eles, o pedido recarregado depois de incluir ou salvar fica guardado dentro do hook e aparece em `dadosPedido` e `dadosDetalhe`.

Arquivos removidos (há backup em `C:\Quality-copia\backup-pedido-hooks-2026-12-14\`):
- `ActionNovoPedido/hooks/useIncluirProdutoPedido.jsx`
- `ActionEditarPedido/IncluirProdutoPedido/hooks/useIncluirProdutoPedido.jsx`
- `ActionVisualizar/IncluirProdutoPedido/hooks/useIncluirProduto.jsx`
- `ActionEditarPedido/EditarProdutoPedido/hooks/useIncluirProdutoPedido.jsx` (sem uso)
- `ActionNovoPedido/hooks/useFecharPedido.jsx` e `useClonarCabecalhoPedido.jsx` (sem uso)

O que mudou no comportamento das telas Visualizar e Novo (agora iguais ao Editar e ao legado):
- **Visualizar:**
  - Usa a mesma regra de botões do legado.
  - O botão Clonar Pedido agora executa a ação (antes não tinha função ligada).
  - Mostra as pendências do fornecedor.
  - A marca é preenchida pelo `IDSUBGRUPOPEDIDO` (antes era pelo nome).
  - O `idResumoPedido` é preenchido (antes ficava `undefined` por causa do erro de digitação `IDPEDIDIO`).
- **Novo:**
  - O fornecedor é verificado uma única vez a cada troca (antes eram 2 vezes, uma delas com o valor antigo).
  - As datas usam `dataPedido` e `dataPrevisaoEntrega`.
  - O checkbox usa a mesma regra do legado.
  - Foram removidos os handlers sem uso que chamavam funções inexistentes (`put`, `ipUsuario`, `refetchListaPedidos`).

Ainda fora do escopo:
- Os hooks de **item** (`useIncluirProduto.jsx` em Editar, Novo e `EditarProdutoPedido`) continuam separados.
- `ActionVisualizar/IncluirProdutoPedido/` (modal e formulário) não é importado por nenhuma tela, ou seja, é código morto.
- Os módulos Cadastro e ComprasADM têm cópias próprias e não foram alterados.

## 13. Ainda não comparado (próxima rodada)

- Inclusão de item:
  - `montarPayloadProdutoInclusao` / `incluirItemNoPedido`
  - `validarSeExisteProdutoCadastradoComMesmaDescricao`
  - `validarSeJaExisteEsteItemNoPedidoAntesDeInserir` (o legado também usa `corProd`)
  - `selecaoreposicao`
  - produto modelo
  - IPI/Encargos na inclusão
- Lista de itens (`retornoDetalhesPedido`): regras de botões por setor, transformado e pedido primário, além das colunas.
- Novo Pedido (`NovoPedido`) e hook Visualizar.
- Impressões `Imprimir_Pedido` / `Imprimir_Pedido_SemPreco` × `ActionPDF` / `ActionPDFSemPreco`.
- Relatórios resumido e detalhado; Produtos por Pedido.
