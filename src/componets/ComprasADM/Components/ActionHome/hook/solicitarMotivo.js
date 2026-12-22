import Swal from "sweetalert2";

/**
 * Abre o diálogo de motivo (equivalente ao msgQuestionInputMotivo do legado).
 * Retorna o motivo digitado ou null quando o usuário cancela.
 */
export const solicitarMotivo = async ({
  titulo,
  placeholder = 'Digite o Motivo',
  minimo = 10,
  maximo = 200,
  somenteAlfanumerico = false,
  textoVoltar = 'Cancelar',
  mensagemVazio = 'Coloque o Motivo!',
}) => {
  const resultado = await Swal.fire({
    icon: 'question',
    title: titulo,
    html: `
      <div>
        <div class="input-group d-block text-dark text-left pt-0">
          <input type="text" id="motivoPedido" class="swal2-input m-0"
            autocomplete="off" placeholder="${placeholder}"
            style="text-transform: uppercase">
          <small class="fw-700">*Mínimo ${minimo} caracteres</small>
        </div>
      </div>
    `,
    width: '25rem',
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'Confirmar',
    cancelButtonText: textoVoltar,
    cancelButtonColor: '#3085d6',
    allowOutsideClick: false,
    allowEscapeKey: false,
    backdrop: true,

    didOpen: () => {
      const input = document.getElementById('motivoPedido');

      if (somenteAlfanumerico) {
        input.addEventListener('keyup', (e) => {
          input.value = e.target.value?.replace(/[^a-zA-Z0-9\s]/g, '')?.replace(/\s{2,}/g, ' ');
        });
      }

      input.focus();
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') Swal.clickConfirm();
      });

      const validationMsg = document.getElementById('swal2-validation-message');
      if (validationMsg) {
        validationMsg.classList.add('text-danger', 'fw-700');
      }
    },

    preConfirm: () => {
      const input = document.getElementById('motivoPedido');
      const motivo = input.value?.trim();

      if (!motivo) {
        input.focus();
        Swal.showValidationMessage(mensagemVazio);
        return false;
      }

      if (motivo.length < minimo) {
        input.value = '';
        input.focus();
        Swal.showValidationMessage(`Motivo Muito Curto, O Motivo Deve Conter no Mínimo ${minimo} Caracteres!`);
        return false;
      }

      if (maximo && motivo.length > maximo) {
        input.focus();
        Swal.showValidationMessage('Motivo Está Muito Grande, Abrevie!');
        return false;
      }

      return motivo;
    },
  });

  if (!resultado.isConfirmed || !resultado.value) return null;

  return resultado.value;
};

export const negarPorPermissao = (usuarioLogado, acao) =>
  Swal.fire({
    icon: "error",
    title: "Permissão Negada!",
    html: `${usuarioLogado?.NOFUNCIONARIO || ''} <br/> Você não tem permissão para ${acao}.`,
    customClass: { container: 'custom-swal' },
  });
