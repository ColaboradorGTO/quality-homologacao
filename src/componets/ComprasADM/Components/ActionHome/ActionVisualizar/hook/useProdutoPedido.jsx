import Swal from "sweetalert2";
import { put } from "../../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../../services/auditLog";

// Equivalente a modal_Cancelar_Produto_Pedido do legado.
//   status 'True'  -> cancelar o item
//   status 'False' -> ativar o item
export const useProdutoPedido = ({ usuarioLogado, handleClick }) => {

    const registrarLog = async (pathFuncao, dados) => {
        try {
            await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
        } catch (erroLog) {
            console.error('Erro ao gerar o LOG:', erroLog);
        }
    };

    const handleAtivarCancelarProdutoPedido = async (row, status = 'True') => {
        const cancelando = status === 'True';
        const txtAcao = cancelando ? 'Cancelar' : 'Ativar';
        const textoCancelaPedido = cancelando ? 'CANCELADO PELO COMPRADOR' : 'ATIVADO PELO COMPRADOR';
        const textoFuncao = cancelando ? 'COMPRAS/CANCELAR PRODUTO DO PEDIDO' : 'COMPRAS/ATIVAR PRODUTO DO PEDIDO';

        const putData = {
            IDDETALHEPEDIDO: parseInt(row?.IDDETALHEPEDIDO || row?.IDDETPEDIDO),
            STCANCELADO: status,
            IDRESPCANCELAMENTO: String(usuarioLogado?.id),
            TXTOBSCANCELAMENTO: textoCancelaPedido,
            IDRESUMOPEDIDO: parseInt(row?.IDRESUMOPEDIDO || row?.IDPEDIDO),
        };

        // aguarda a confirmação do usuário antes de enviar
        const confirmacao = await Swal.fire({
            title: `Certeza que Deseja ${txtAcao} esse Produto do Pedido?`,
            text: 'Você não poderá reverter esta ação!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancelar',
            customClass: {
                confirmButton: 'btn btn-primary',
                cancelButton: 'btn btn-danger',
                actions: 'swal-button-spacing'
            },
            buttonsStyling: false,
        });

        if (!confirmacao.isConfirmed) return;

        try {
            const response = await put('/atualizacao-status-produto-pedido/:id', putData);

            await registrarLog(textoFuncao, putData);

            await Swal.fire({
                icon: 'success',
                title: 'Sucesso',
                text: cancelando ? 'Produto Cancelado com Sucesso!' : 'Produto Ativado com Sucesso!',
            });

            handleClick?.();
            return response;
        } catch (error) {
            console.error(error);
            await registrarLog('COMPRAS/ERRO AO ATUALIZAR STATUS DO PRODUTO DO PEDIDO', putData);

            Swal.fire({
                icon: 'error',
                title: 'Erro',
                text: 'Erro ao atualizar o status do produto do pedido.',
            });
        }
    };

    return { handleAtivarCancelarProdutoPedido };
}
