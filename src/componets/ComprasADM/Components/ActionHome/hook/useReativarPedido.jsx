import Swal from "sweetalert2";
import { put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";
import { negarPorPermissao, solicitarMotivo } from "./solicitarMotivo";

// Equivalente a modalReativarPedido do legado (COMPRASADM/REATIVAR PEDIDO).
export const useReativarPedido = ({ usuarioLogado, optionsModulos, handleClick }) => {

    const registrarLog = async (pathFuncao, dados) => {
        try {
            await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
        } catch (erroLog) {
            console.error('Erro ao gerar o LOG:', erroLog);
        }
    };

    const handleReativarPedido = async (row) => {
        if (optionsModulos?.[0]?.ALTERAR == 'False') {
            negarPorPermissao(usuarioLogado, 'reativar pedidos');
            return;
        }

        const idPedido = parseInt(row?.IDRESUMOPEDIDO || row?.IDPEDIDO);

        const confirmacao = await Swal.fire({
            title: `Certeza que Deseja Reativar o Pedido(${idPedido}) ?`,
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

        const motivoReativacao = await solicitarMotivo({
            titulo: `Motivo da Reativação do Pedido(${idPedido}) ?`,
            placeholder: 'Digite o Motivo',
            minimo: 10,
            maximo: 200,
            mensagemVazio: 'Adicione o Motivo da Reativação Com no Mínimo 10 Caracteres!',
        });

        if (!motivoReativacao) return;

        const putData = {
            IDRESUMOPEDIDO: idPedido,
            IDRESPREATIVACAO: parseInt(usuarioLogado?.id),
            TXTMOTIVOREATIVACAO: motivoReativacao.toUpperCase(),
        };

        try {
            Swal.fire({
                title: 'Reativando Pedido, aguarde...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
            });

            const response = await put("/reativar-pedido/:id", putData);

            await registrarLog('COMPRASADM/REATIVAR PEDIDO', putData);

            await Swal.fire({
                icon: "success",
                title: "Sucesso!",
                text: "Reativação Realizada Com Sucesso!",
                timer: 5000,
                customClass: { container: 'custom-swal' },
            });

            handleClick?.();
            return response;
        } catch (error) {
            console.error(error);
            await registrarLog('COMPRASADM/ERRO AO REATIVAR PEDIDO', putData);

            Swal.fire({
                icon: "error",
                title: "Erro ao Reativar Pedido",
                text: "Erro ao tentar reativar o pedido, recarregue e tente novamente!",
                timer: 5000,
                customClass: { container: 'custom-swal' },
            });
        }
    };

    return { handleReativarPedido };
}
