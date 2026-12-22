import { useState } from "react";
import Swal from "sweetalert2";
import { post, put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";

export const useEnviarPedidoCompras = ({
    usuarioLogado,
    optionsModulos,
    handleClick
}) => {
    const [loading, setLoading] = useState(false);

    // Mesma regra do legado: só devolve se o usuário estiver autorizado e o pedido for válido.
    const validarSePedidoPodeSerAjustado = async (IDPEDIDO) => {
        let stPedidoValidoParaAjuste = false;

        Swal.fire({
            title: 'Validando dados, aguarde...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading(); }
        });

        try {
            const resposta = await post('/validar-pedido-ajuste-compras', {
                IDRESUMOPEDIDO: Number(IDPEDIDO),
                IDFUNCIONARIO: Number(usuarioLogado?.id),
            });

            const { STAUTORIZADO, STPEDIDOVALIDO, msg } = resposta || {};

            Swal.close();

            if (STAUTORIZADO && STPEDIDOVALIDO) {
                stPedidoValidoParaAjuste = true;
            } else {
                await Swal.fire({
                    icon: 'warning',
                    text: msg || 'Pedido não autorizado para devolução!',
                    customClass: { container: 'custom-swal' },
                });
            }
        } catch (error) {
            console.log(error);
            await Swal.fire({
                icon: 'error',
                text: 'Erro ao tentar validar os dados do pedido, recarregue e tente novamente!',
                customClass: { container: 'custom-swal' },
            });
        }

        return { stPedidoValidoParaAjuste };
    };

    const enviarPedidoCompras = async (IDPEDIDO) => {

        try {
            const { stPedidoValidoParaAjuste } = await validarSePedidoPodeSerAjustado(IDPEDIDO);

            if (!stPedidoValidoParaAjuste) return;

            const confirmacao = await Swal.fire({
                title: "Certeza que Deseja Enviar o Pedido para o Dep. Compras?",
                text: "Você não poderá reverter esta ação!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Sim, Enviar",
                cancelButtonText: "Cancelar",
                customClass: {
                    confirmButton: "btn btn-primary btn-lg",
                    cancelButton: "btn btn-danger btn-lg",
                    container: 'custom-swal',
                },
            });

            if (!confirmacao.isConfirmed) return;

            const { value: motivo } = await Swal.fire({
                title: "Motivo da Devolução do Pedido?",
                input: "textarea",
                inputPlaceholder: "Motivo da Devolução do Pedido!",
                width: "25rem",
                focusConfirm: false,
                showCancelButton: true,
                confirmButtonText: "Confirmar",
                cancelButtonText: "Voltar",
                cancelButtonColor: "#3085d6",
                inputValidator: (value) => {
                    if (!value) {
                        return "Coloque o Motivo da Devolução do Pedido!";
                    } else if (value.length < 10) {
                        return "Motivo muito curto, deve conter no mínimo 10 caracteres!";
                    }
                },
            });

            if (!motivo) return;

            // Igual ao legado: remove caracteres especiais, colapsa espaços e deixa em caixa alta.
            const txtMotivo = motivo
                .replace(/[^a-zA-ZÀ-ÿ0-9, ]/g, '')
                .replace(/\s{2,}/g, ' ')
                .trim()
                .toUpperCase();

            setLoading(true);

            Swal.fire({
                title: 'Enviando Pedido, aguarde...',
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });

            const dados = {
                IDANDAMENTO: parseInt(15),
                TXTOBSDEVPEDIDO: txtMotivo,
                IDRESUMOPEDIDO: parseInt(IDPEDIDO),
            };

            const response = await put("/andamento-pedido/:id", dados);

            await registrarLogAuditoria({
                idFuncionario: usuarioLogado?.id,
                pathFuncao: "CADASTRO/ENVIAR PEDIDO PARA COMPRAS",
                dados: dados
            });

            await Swal.fire({
                icon: "success",
                title: "Pedido Enviado!",
                text: "O pedido foi enviado com sucesso.",
                customClass: {
                    container: 'custom-swal',
                },
            });

            handleClick()
            return response.data;
        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Erro ao Enviar Pedido",
                text: "Erro ao tentar enviar pedido para o compras, recarregue e tente novamente!",
                customClass: {
                    container: 'custom-swal',
                },
            });
        } finally {
            setLoading(false);
        }
    };

    return { enviarPedidoCompras, loading };
};
