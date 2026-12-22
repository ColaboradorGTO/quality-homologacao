import Swal from "sweetalert2";
import { put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";

// Equivalente a modal_Cancel_ImagemProd do legado (cancelar a imagem do pedido).
export const useExcluirImagemProduto = ({ usuarioLogado, optionsModulos, handleClick }) => {

    const registrarLog = async (pathFuncao, dados) => {
        try {
            await registrarLogAuditoria({ idFuncionario: usuarioLogado?.id, pathFuncao, dados });
        } catch (erroLog) {
            console.error('Erro ao gerar o LOG:', erroLog);
        }
    };

    const handleExcluir = async (IDIMAGEM, STATIVO) => {
        if (optionsModulos?.[0]?.ALTERAR == 'False') {
            Swal.fire({
                icon: 'error',
                title: 'Acesso Negado',
                html: `${usuarioLogado?.NOFUNCIONARIO}, você não tem permissão para cancelar a imagem do produto.`,
                customClass: { container: 'custom-swal' }
            });
            return;
        }

        const result = await Swal.fire({
            position: 'center',
            title: `Certeza que Deseja Cancelar essa Imagem?`,
            text: 'Você não poderá reverter a ação!',
            icon: 'warning',
            showCancelButton: true,
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            confirmButtonText: 'OK',
            customClass: {
                confirmButton: 'btn btn-primary mr-2',
                cancelButton: 'btn btn-danger ml-2',
                loader: 'custom-loader',
                container: 'custom-swal'
            },
            buttonsStyling: false
        });

        if (!result.isConfirmed) return;

        const putData = {
            IDIMAGEM: IDIMAGEM,
            STATIVO: STATIVO
        };

        try {
            const response = await put(`/atualiza-imagem/:id`, putData);

            await registrarLog('COMPRASADM/ATUALIZA IMAGEM', putData);

            await Swal.fire({
                icon: 'success',
                title: 'Sucesso!',
                text: 'Imagem cancelada com sucesso!',
                timer: 3000,
                customClass: { container: 'custom-swal' }
            });

            handleClick?.();
            return response;
        } catch (error) {
            console.error(error);
            await registrarLog('COMPRASADM/ERRO AO ATUALIZAR IMAGEM', putData);

            Swal.fire({
                title: 'Erro!',
                text: `Erro ao atualizar a Imagem do Produto: ${error}`,
                icon: 'error',
                customClass: { container: 'custom-swal' }
            });
        }
    };

    return { handleExcluir };
}
