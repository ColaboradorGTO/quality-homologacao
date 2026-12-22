import Swal from "sweetalert2";
import { put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";
import { getDataAtual } from "../../../../../utils/dataAtual";
import { negarPorPermissao, solicitarMotivo } from "./solicitarMotivo";

// Equivalente a modal_Cancelar_Pedido do legado (COMPRASADM/CANCELAR PEDIDO).
export const useCancelarPedido = ({ usuarioLogado, optionsModulos, handleClick }) => {

    const registrarLog = async (pathFuncao, dados) => {
        try {
            await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
        } catch (erroLog) {
            console.error('Erro ao gerar o LOG:', erroLog);
        }
    };

    // status 'True' = cancelar (andamento 13) | 'False' = ativar (andamento 6)
    const handleCancelarPedido = async (row, status = 'True') => {
        if (optionsModulos?.[0]?.ALTERAR == 'False') {
            negarPorPermissao(usuarioLogado, 'cancelar pedidos');
            return;
        }

        const idPedido = parseInt(row?.IDRESUMOPEDIDO || row?.IDPEDIDO);
        const idAndamento = status == 'True' ? 13 : 6;
        const acao = status == 'True' ? 'Cancelar' : 'Ativar';

        const confirmacao = await Swal.fire({
            title: `Certeza que Deseja ${acao} o Pedido(${idPedido}) ?`,
            text: "Você não poderá reverter esta ação!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Confirmar",
            cancelButtonText: "Cancelar",
            customClass: {
                confirmButton: "btn btn-primary btn-lg",
                cancelButton: "btn btn-danger btn-lg",
            },
        });

        if (!confirmacao.isConfirmed) return;

        const motivoCancelamento = await solicitarMotivo({
            titulo: `Motivo do ${acao === 'Cancelar' ? 'Cancelamento' : 'Ativação'} do Pedido(${idPedido}) ?`,
            placeholder: 'Motivo do Cancelamento do Pedido!',
            minimo: 10,
            maximo: 200,
            somenteAlfanumerico: true,
            textoVoltar: 'Voltar',
            mensagemVazio: 'Coloque o Motivo da Cancelamento do Pedido!',
        });

        if (!motivoCancelamento) return;

        const putData = {
            IDRESUMOPEDIDO: idPedido,
            IDANDAMENTO: idAndamento,
            IDRESPCANCELAMENTO: parseInt(usuarioLogado?.id),
            DSMOTIVOCANCELAMENTO: motivoCancelamento.toString(),
            DTCANCELAMENTO: getDataAtual(),
            STCANCELADO: status,
        };

        try {
            Swal.fire({
                title: status == 'True' ? 'Cancelando Pedido, aguarde...' : 'Ativando Pedido, aguarde...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
            });

            const response = await put("/cancelar-pedido/:id", putData);

            await registrarLog('COMPRASADM/CANCELAR PEDIDO', putData);

            await Swal.fire({
                icon: "success",
                title: "Sucesso!",
                text: status == 'True' ? "Cancelamento Realizado Com Sucesso!" : "Ativação Realizada Com Sucesso!",
                timer: 5000,
                customClass: { container: 'custom-swal' },
            });

            handleClick?.();
            return response;
        } catch (error) {
            console.error(error);
            await registrarLog('COMPRASADM/ERRO AO CANCELAR PEDIDO', putData);

            Swal.fire({
                icon: "error",
                title: "Erro!",
                text: "Erro ao tentar cancelar o pedido para o Compras ADM, recarregue e tente novamente!",
                timer: 5000,
                customClass: { container: 'custom-swal' },
            });
        }
    };

    return { handleCancelarPedido };
}
