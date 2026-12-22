import Swal from "sweetalert2";
import { put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";
import { negarPorPermissao, solicitarMotivo } from "./solicitarMotivo";

const ANDAMENTO_COMPRAS = 1;
const ANDAMENTO_CADASTRO = 4;

// Equivalente a Enviar_Pedido do legado.
//   idAndamento 1 -> devolve para Compras (exige motivo)
//   idAndamento 4 -> envia para Cadastro
export const useEnviarPedido = ({ usuarioLogado, optionsModulos, handleClick }) => {

    const registrarLog = async (pathFuncao, dados) => {
        try {
            await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
        } catch (erroLog) {
            console.error('Erro ao gerar o LOG:', erroLog);
        }
    };

    const handleEnviarPedido = async (row, idAndamento) => {
        if (optionsModulos?.[0]?.ALTERAR == 'False') {
            negarPorPermissao(usuarioLogado, 'enviar pedidos');
            return;
        }

        const idPedido = parseInt(row?.IDRESUMOPEDIDO || row?.IDPEDIDO);
        const paraCompras = Number(idAndamento) === ANDAMENTO_COMPRAS;
        const destino = paraCompras ? 'Compras' : 'Cadastros';

        const confirmacao = await Swal.fire({
            title: `Certeza que Deseja Enviar o Pedido para o Dep. ${destino}?`,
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

        let motivoDevolucao = '';

        if (paraCompras) {
            motivoDevolucao = await solicitarMotivo({
                titulo: 'Motivo da Devolução do Pedido?',
                placeholder: 'Motivo da Devolução do Pedido!',
                minimo: 10,
                maximo: 0,
                textoVoltar: 'Voltar',
                mensagemVazio: 'Coloque o Motivo da Devolução do Pedido!',
            });

            if (!motivoDevolucao) return;
        }

        const putData = {
            IDRESUMOPEDIDO: idPedido,
            IDANDAMENTO: Number(idAndamento) === ANDAMENTO_CADASTRO ? ANDAMENTO_CADASTRO : ANDAMENTO_COMPRAS,
            TXTOBSDEVPEDIDO: paraCompras ? motivoDevolucao : '',
        };

        const pathFuncao = paraCompras
            ? 'COMPRAS ADM/ENVIAR PEDIDO PARA COMPRAS'
            : 'COMPRAS ADM/ENVIAR PEDIDO PARA CADASTROS';

        try {
            Swal.fire({
                title: 'Enviando Pedido, aguarde...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
            });

            // rota do Node (intermediária do atualizacao-andamento-pedido.xsjs)
            const response = await put("/andamento-pedido/:id", putData);

            await registrarLog(pathFuncao, putData);

            await Swal.fire({
                icon: "success",
                title: "Sucesso!",
                text: "Pedido Enviado Com Sucesso!",
                showConfirmButton: false,
                timer: 5000,
            });

            handleClick?.();
            return response;
        } catch (error) {
            console.error(error);
            await registrarLog(
                paraCompras ? 'COMPRAS ADM/ERRO AO ENVIAR PEDIDO PARA COMPRAS' : 'COMPRAS ADM/ERRO AO ENVIAR PEDIDO PARA CADASTROS',
                putData
            );

            Swal.fire({
                icon: "error",
                title: "Erro ao Enviar Pedido",
                text: "Não Foi Possível Enviar o Pedido, TENTE NOVAMENTE OU ENTRE EM CONTATO COM O SUPORTE!",
                timer: 5000,
                customClass: { container: 'custom-swal' },
            });
        }
    };

    return { handleEnviarPedido };
}
