// Serviço do Pedido de Compras: funções puras (conversões, payload, regras de tela)
// e chamadas HTTP. Equivalente às rotinas de pedido do legado (functionPrincipalCompras.js).
import axios from "axios";
import { get, post, put } from "../../api/funcRequest";
import { optionsTipoFrete, optionsTipoPedido, optionsEnviar, optionsFiscal } from "../../../parceiro.json";

export { optionsTipoFrete, optionsTipoPedido, optionsEnviar, optionsFiscal };

// ============================================================================================
// Conversões
// ============================================================================================

// "1.234,56" / "10.00" / 10 → número (legado: .replace(".", "").replace(",", "."))
export const numeroPtBr = (valor) => {
  if (typeof valor === 'number') return isNaN(valor) ? 0 : valor;
  let texto = String(valor ?? '').trim();
  if (!texto) return 0;
  if (texto.includes(',')) texto = texto.replace(/\./g, '').replace(',', '.');
  const numero = parseFloat(texto);
  return isNaN(numero) ? 0 : numero;
};

// Os selects podem guardar o objeto { value, label } ou só o valor
export const valorSelect = (selecionado) => (
  selecionado && typeof selecionado === 'object' ? selecionado.value : selecionado
);

export const labelOpcao = (opcoes, valor) =>
  (opcoes || []).find(o => String(o.value) === String(valor))?.label || valor;

// "DD-MM-YYYY", "DD/MM/YYYY" ou "YYYY-MM-DD hh:mm" → "YYYY-MM-DD" (input type="date")
export const formatarDataParaInput = (valorData) => {
  if (!valorData) return '';
  const somenteData = String(valorData).split(' ')[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(somenteData)) return somenteData;

  const partes = somenteData.split(/[-/]/);
  if (partes.length === 3) {
    const [dia, mes, ano] = partes;
    if (ano?.length === 4) return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  }
  return somenteData;
};

export const extrairIdResumoPedido = (resposta) => {
  const retorno = resposta?.data ?? resposta;
  const item = Array.isArray(retorno) ? retorno[0] : retorno;
  return Number(item?.IDRESUMOPEDIDO || 0);
};

// ============================================================================================
// Payload do cabeçalho — legado: montarPayloadCabecalhoPedido / montarPayloadoFecharPedido
// ============================================================================================
export const montarPayloadCabecalhoPedido = (cabecalho) => {
  const idMarca = parseInt(valorSelect(cabecalho.marcaSelecionada));

  return {
    IDRESUMOPEDIDO: parseInt(cabecalho.idResumo || 0) || 0,
    IDGRUPOEMPRESARIAL: idMarca,
    IDSUBGRUPOEMPRESARIAL: idMarca,
    IDCOMPRADOR: parseInt(valorSelect(cabecalho.compradorSelecionado)),
    IDCONDICAOPAGAMENTO: parseInt(valorSelect(cabecalho.condicoesPagamentosSelecionado)),
    IDFORNECEDOR: String(valorSelect(cabecalho.fornecedorSelecionado) ?? ''),
    IDTRANSPORTADORA: parseInt(valorSelect(cabecalho.transportadoraSelecionada)),
    IDANDAMENTO: parseInt(cabecalho.andamento) || 1,
    MODPEDIDO: valorSelect(cabecalho.tipoPedidoSelecionado) || '',
    NOVENDEDOR: cabecalho.vendedor || '',
    EEMAILVENDEDOR: cabecalho.emailVendedor || '',
    DTPEDIDO: cabecalho.dataPedido || '',
    DTPREVENTREGA: cabecalho.dataPrevisaoEntrega || '',
    TPFRETE: valorSelect(cabecalho.freteSelecionado) || '',
    DESCPERC01: numeroPtBr(cabecalho.desconto1),
    DESCPERC02: numeroPtBr(cabecalho.desconto2),
    DESCPERC03: numeroPtBr(cabecalho.desconto3),
    PERCCOMISSAO: numeroPtBr(cabecalho.comissao),
    VRTOTALLIQUIDO: numeroPtBr(cabecalho.totalLiq),
    // legado: OBSPEDIDO = observação do fornecedor, OBSPEDIDO2 = observação interna
    OBSPEDIDO: cabecalho.obsFornecedor || '',
    OBSPEDIDO2: cabecalho.obsInterna || '',
    DTFECHAMENTOPEDIDO: cabecalho.dataAtual,
    DTCADASTRO: cabecalho.dataAtual,
    TPARQUIVO: valorSelect(cabecalho.enviarSelecionado) || '',
    STDISTRIBUIDO: 'False',
    STAGRUPAPRODUTO: 'False',
    STCANCELADO: 'False',
    TPFISCAL: valorSelect(cabecalho.fiscalSelecionado) || '',
    STRASCUNHO: cabecalho.stRascunho || 'False',
    STPEDIDOPORINTEMEDIARIO: cabecalho.stPedidoPorIntermediario || 'False'
  };
};

// Campos obrigatórios do cabeçalho — legado: validarCamposCabecalhoPedido
// (todos, exceto obs, descontos, líquido, comissão e e-mail). Retorna os nomes que faltam.
export const camposCabecalhoNaoPreenchidos = (cabecalho) => {
  const campos = [
    ['Fornecedor', valorSelect(cabecalho.fornecedorSelecionado)],
    ['Data Pedido', cabecalho.dataPedido],
    ['Data Entrega', cabecalho.dataPrevisaoEntrega],
    ['Tipo Fiscal', valorSelect(cabecalho.fiscalSelecionado)],
    ['Enviar', valorSelect(cabecalho.enviarSelecionado)],
    ['Comprador', valorSelect(cabecalho.compradorSelecionado)],
    ['Marca', valorSelect(cabecalho.marcaSelecionada)],
    ['Condições de Pagamento', valorSelect(cabecalho.condicoesPagamentosSelecionado)],
    ['Tipo de Pedido', valorSelect(cabecalho.tipoPedidoSelecionado)],
    ['Vendedor', cabecalho.vendedor],
    ['Transportadora', valorSelect(cabecalho.transportadoraSelecionada)],
    ['Tipo Frete', valorSelect(cabecalho.freteSelecionado)],
  ];

  return campos
    .filter(([, valor]) => valor === undefined || valor === null || String(valor).trim() === '' || String(valor) === '0')
    .map(([nome]) => nome);
};

// ============================================================================================
// Regras da tela (botões, travas, checkbox) — legado: retornoVisualizarPedido
// ============================================================================================
export const BOTOES_NOVO_PEDIDO = {
  incluir: true,
  fechar: true,
  salvar: false,
  clonar: false,
  clonarCabecalho: true,
  novoPedido: true
};

export const calcularEstadoTelaPedido = (dados) => {
  const idAndamento = parseInt(dados?.IDANDAMENTO || '0', 10);
  const setor = String(dados?.DSSETOR || '');
  const stCancelado = String(dados?.STCANCELADO || 'False').trim() === 'True';
  const stMigradoSap = String(dados?.STMIGRADOSAP || 'False') === 'True';
  const isPedidoRN = String(dados?.STPEDIDOPRIMARIO || 'False') === 'True';
  const idPedidoPrimario = parseInt(dados?.IDPEDIDOPRIMARIO || '0', 10);
  const isPedidoSecundario = idPedidoPrimario > 0;
  const liberado = idAndamento === 1 || idAndamento === 15;

  const stBloqueado = isPedidoSecundario || stMigradoSap || stCancelado || !liberado;

  let botoes = {
    incluir: false,
    fechar: false,
    salvar: false,
    clonar: stMigradoSap ? false : stCancelado ? (idAndamento === 2 || idAndamento === 5) : setor !== 'COMPRAS',
    clonarCabecalho: true,
    novoPedido: true
  };

  if (isPedidoSecundario) {
    botoes = { incluir: false, fechar: false, salvar: false, clonar: false, clonarCabecalho: false, novoPedido: true };
  } else if (!stCancelado && setor === 'COMPRAS' && liberado) {
    botoes = { ...botoes, incluir: true, fechar: true, salvar: !stBloqueado };
  }

  return {
    botoes,
    camposHabilitados: !stBloqueado,
    checkbox: {
      disabled: isPedidoSecundario || isPedidoRN || stMigradoSap || stCancelado,
      checked: isPedidoSecundario || isPedidoRN
    },
    titulo: {
      idPedido: String(dados?.IDPEDIDO || ''),
      prefixo: `Pedido ${isPedidoSecundario ? 'Secundário ' : isPedidoRN ? 'Primário ' : ''}`,
      stCancelado,
      idAndamento,
      setor
    }
  };
};

// ============================================================================================
// HTTP
// ============================================================================================
export const obterIPUsuario = async () => {
  try {
    const { data } = await axios.get("https://ifconfig.me/ip");
    if (data?.ip) return data.ip;
  } catch (error) {
    console.error("Erro ao buscar IP via ifconfig.me:", error);
  }

  try {
    const { data } = await axios.get("https://api.ipify.org?format=json");
    return data?.ip || null;
  } catch (error) {
    console.error("Erro ao buscar IP via ipify.org:", error);
    return null;
  }
};

export const registrarLogPedido = async (idFuncionario, pathFuncao, dados) => {
  try {
    const ip = await obterIPUsuario();
    await post('/log-web', {
      IDFUNCIONARIO: String(idFuncionario),
      PATHFUNCAO: pathFuncao,
      DADOS: JSON.stringify(dados ?? ''),
      IP: ip || 'Indisponível'
    });
  } catch (error) {
    console.error('Erro ao registrar log:', error);
  }
};

export const buscarCabecalhoPedido = (idPedido) => get(`/lista-pedidos?idPedido=${idPedido}`);
export const buscarItensPedido = (idPedido, { somenteGradeAtiva = false } = {}) =>
  get(`/lista-detalhe-pedidos?idPedido=${idPedido}${somenteGradeAtiva ? '&somenteGradeAtiva=True' : ''}`);
export const buscarUltimoPedidoDoFornecedor = (idFornecedor) =>
  get(`/lista-pedidos?pageSize=1&page=1&idFornecedor=${idFornecedor}`);
export const buscarFornecedor = (idFornecedor) => get(`/fornecedores?idFornecedor=${idFornecedor}`);
export const buscarUltimoPedidoDoComprador = (idComprador, idPedido) =>
  get(`/ultimo-pedido?idcomprador=${idComprador}&idPedido=${idPedido}`);

export const criarPedido = (payload) => post('/pedido', payload);
export const atualizarPedido = (payload) => put('/atualizar-pedido/:id', payload);
export const finalizarPedido = (payload) => put('/finalizar-pedido/:id', payload);
export const clonarPedido = (payload) => post('/clonar-pedido', payload);
