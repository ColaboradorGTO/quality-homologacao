import { useState } from "react";
import Swal from "sweetalert2";
import { get, post, put } from "../../../../../api/funcRequest";
import { registrarLogAuditoria } from "../../../../../services/auditLog";

export const useMigrarPedidoSap = ({
  usuarioLogado,
  optionsModulos,
  handleClick
}) => {
  const [loading, setLoading] = useState(false);

  // Mesma regra do legado: só migra/atualiza se não houver produto pendente de migração.
  const validarDadosDoPedidoAntesDeMigrarSAP = async (idResPedido) => {
    let stPedidoValidoParaMigrarSAP = false;

    Swal.fire({
      title: 'Validando dados do pedido, aguarde...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    try {
      const response = await get(`/detalhe-produto-pedidos?stMigradoSap=False&idResumoPedido=${idResPedido}`)

      Swal.close();

      if (response.data && response.data.length > 0) {
        await Swal.fire({
          icon: 'warning',
          title: 'Atenção',
          text: `Existe Produtos do Pedido( ${idResPedido} ) que não foram Migrados para o SAP`,
          customClass: {
            container: 'custom-swal'
          }
        })
      } else {
        stPedidoValidoParaMigrarSAP = true;
      }
    } catch (error) {
      console.log('Erro ao tentar validar os dados do pedido, carregue e tente novamente!', error)
      await Swal.fire({
        position: 'center',
        icon: 'error',
        text: 'Erro ao validar os dados do pedido, recarregue e tente novamente!',
        showConfirmButton: false,
        timer: 5000,
        customClass: {
          container: 'custom-swal',
        }
      })
    }

    return { stPedidoValidoParaMigrarSAP }
  }

  const handleMigrarPedidoSap = async (IDRESUMOPEDIDIO) => {
    const idResPedido = IDRESUMOPEDIDIO;
    const postData = {
      IDRESUMOPEDIDO: parseInt(idResPedido),
    };

    const { stPedidoValidoParaMigrarSAP } = await validarDadosDoPedidoAntesDeMigrarSAP(idResPedido)

    if (!stPedidoValidoParaMigrarSAP) return;

    const confirmacao = await Swal.fire({
      icon: 'warning',
      title: 'Certeza que deseja migrar esse pedido para o SAP?',
      text: 'Você não poderá reverter esta ação!',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: 'Sim',
      cancelButtonText: 'Não',
    });

    if (!confirmacao.isConfirmed) return;

    try {
      setLoading(true);

      Swal.fire({
        title: 'Migrando pedido para o SAP, aguarde...',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      const response = await post(`/por-codigo-pedido-compra`, postData)

      await registrarLogAuditoria({
        idFuncionario: usuarioLogado?.id,
        pathFuncao: 'CADASTRO/MIGRAR PEDIDO PARA O SAP',
        dados: postData
      });

      await Swal.fire({
        position: 'center',
        icon: 'success',
        title: 'Pedido migrado para o SAP com sucesso',
        timer: 5000,
        customClass: {
          container: 'custom-swal',
        }
      })

      handleClick()

      return response?.data;

    } catch (error) {
      console.log('Erro ao tentar migrar o pedido para o SAP', error)

      await registrarLogAuditoria({
        idFuncionario: usuarioLogado?.id,
        pathFuncao: 'CADASTRO/ERRO AO MIGRAR PEDIDO PARA O SAP',
        dados: postData
      });

      Swal.fire({
        icon: 'error',
        title: 'Erro ao migrar o pedido para o SAP',
        text: error?.response?.data?.message || error?.response?.data?.msg || 'Erro ao tentar migrar o pedido, recarregue e tente novamente!',
        customClass: {
          container: 'custom-swal',
        }
      })
    } finally {
      setLoading(false);
    }
  }

  // Andamento 17: envia as atualizações do pedido já migrado para o SAP.
  const handleAtualizarPedidoSap = async (IDRESUMOPEDIDIO) => {
    const idResPedido = IDRESUMOPEDIDIO;
    const putData = {
      IDRESUMOPEDIDO: parseInt(idResPedido),
    };

    const { stPedidoValidoParaMigrarSAP } = await validarDadosDoPedidoAntesDeMigrarSAP(idResPedido)

    if (!stPedidoValidoParaMigrarSAP) return;

    const confirmacao = await Swal.fire({
      icon: 'warning',
      title: 'Certeza que deseja atualizar esse pedido no SAP?',
      text: 'Você não poderá reverter esta ação!',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: 'Sim',
      cancelButtonText: 'Não',
    });

    if (!confirmacao.isConfirmed) return;

    try {
      setLoading(true);

      Swal.fire({
        title: 'Migrando atualizações do pedido para o SAP, aguarde...',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      const response = await put(`/atualizar-linhas-pedido-sap/:id`, putData)

      await registrarLogAuditoria({
        idFuncionario: usuarioLogado?.id,
        pathFuncao: 'CADASTRO/ATUALIZAR PEDIDO SAP',
        dados: putData
      });

      await Swal.fire({
        position: 'center',
        icon: 'success',
        title: 'Pedido atualizado no SAP com sucesso',
        timer: 5000,
        customClass: {
          container: 'custom-swal',
        }
      })

      handleClick()

      return response?.data;

    } catch (error) {
      console.log('Erro ao tentar atualizar o pedido no SAP', error)

      await registrarLogAuditoria({
        idFuncionario: usuarioLogado?.id,
        pathFuncao: 'CADASTRO/ERRO AO ATUALIZAR PEDIDO SAP',
        dados: putData
      });

      Swal.fire({
        icon: 'error',
        title: 'Erro ao atualizar o pedido no SAP',
        text: error?.response?.data?.message || error?.response?.data?.msg || 'Erro ao tentar atualizar o pedido no SAP, recarregue e tente novamente!',
        customClass: {
          container: 'custom-swal',
        }
      })
    } finally {
      setLoading(false);
    }
  }

  return { handleMigrarPedidoSap, handleAtualizarPedidoSap, loading };
};
