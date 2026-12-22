import { get } from "../../../../../api/funcRequest";
import { buscarTodasPaginas } from "../../../../../services/paginatedFetch";

// Igual ao legado: "Selecione..." (0 / '0' / vazio) vira filtro vazio.
const valorFiltro = (valor) => {
    if (valor === undefined || valor === null) return '';
    const texto = String(valor).trim();
    return texto === '' || texto === '0' ? '' : texto;
};

export const fetchListaFabricantes = async () => {
    const urlApi = `/fabricantes`;

    return buscarTodasPaginas(urlApi);
}

export const fetchListaPedidos = async ({ dataInicio, dataFim, marcaSelecionada, fornecedorSelecionado, fabricanteSelecionado, compradorSelecionado, situacaoSelecionada, numeroPedido, tipoPedido }) => {
    const idPedido = valorFiltro(numeroPedido);
    const stRelacao = idPedido.length > 0;
    const urlApi = `/lista-pedidos?tpPedido=${valorFiltro(tipoPedido)}&idPedido=${idPedido}&stRelacao=${stRelacao}&dataPesquisaInicio=${dataInicio}&dataPesquisaFim=${dataFim}&idMarca=${valorFiltro(marcaSelecionada)}&idFornecedor=${valorFiltro(fornecedorSelecionado)}&idFabricante=${valorFiltro(fabricanteSelecionado)}&idComprador=${valorFiltro(compradorSelecionado)}&stSituacaoSAP=${valorFiltro(situacaoSelecionada)}`;

    return buscarTodasPaginas(urlApi);
}

export const fetchPedidosResumido = async ({ dataInicio, dataFim, marcaSelecionada, fornecedorSelecionado, numeroPedido, fabricanteSelecionado, compradorSelecionado, situacaoSelecionada, tipoPedido }) => {
    const idPedido = valorFiltro(numeroPedido);
    const stRelacao = idPedido.length > 0;
    const urlApi = `/lista-pedidos?tpPedido=${valorFiltro(tipoPedido)}&dataPesquisaInicio=${dataInicio}&dataPesquisaFim=${dataFim}&idFornecedor=${valorFiltro(fornecedorSelecionado)}&idMarca=${valorFiltro(marcaSelecionada)}&idPedido=${idPedido}&stRelacao=${stRelacao}&idFabricante=${valorFiltro(fabricanteSelecionado)}&idComprador=${valorFiltro(compradorSelecionado)}&stSituacaoSAP=${valorFiltro(situacaoSelecionada)}`;

    return buscarTodasPaginas(urlApi);
}

export  const fetchPedidosDetalhados = async ({ dataInicio, dataFim, marcaSelecionada, fornecedorSelecionado, numeroPedido }) => {
    const urlApi = `/listaPedidosDetalhado?dataPesquisaInicio=${dataInicio}&dataPesquisaFim=${dataFim}&idFornecedor=${valorFiltro(fornecedorSelecionado)}&idMarca=${valorFiltro(marcaSelecionada)}&idPedido=${valorFiltro(numeroPedido)}`;

    return buscarTodasPaginas(urlApi);
}

export const fetchPedidosCriados = async ({ dataInicio, dataFim, marcaSelecionada, fornecedorSelecionado, numeroPedido }) => {
    const urlApi = `/cadastrar-produto-Pedido?idResumoPedido=${valorFiltro(numeroPedido)}&dataPesquisaInicio=${dataInicio}&dataPesquisaFim=${dataFim}`;

    return buscarTodasPaginas(urlApi);
}
