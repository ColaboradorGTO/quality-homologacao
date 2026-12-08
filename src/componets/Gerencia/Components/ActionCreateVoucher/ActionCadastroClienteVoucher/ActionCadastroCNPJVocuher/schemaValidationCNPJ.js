import * as yup from "yup";
import { validaEmail } from "../../../../../../utils/validaEmail";
import { validarCNPJ } from "../../../../../../utils/mascaraCNPJ";

/* export const schema = yup.object().shape({
    // Identificação
    idClienteEmpresa: yup.string(),
    tipoCliente: yup.string(),
    dataCadastroCliente: yup.date(),

    // Dados Empresariais
    IECliente: yup.string(), // Inscrição Estadual
    IMCliente: yup.string(), // Inscrição Municipal
    cnaeCliente: yup.string(),

    cnpjCliente: yup.string().required('CNPJ Obrigatório'),
    nomeClienteRazaoCliente: yup.string()
        .required('Nome/Razão Social Obrigatório')
        .test('nome-valido', 'Nome da empresa deve conter apenas letras e espaços, favor preencher e tentar novamente!', (value) => {
            if (!value) return false;
            return /^[A-Za-zÀ-ÿ\s]+$/.test(value);
        }),
    sobrenomeCliente: yup.string()
        .required('Razão Social Obrigatória')
        .test('sobrenome-valido', 'Razão Social deve conter apenas letras e espaços, favor preencher e tentar novamente!', (value) => {
            if (!value) return false;
            return /^[A-Za-zÀ-ÿ\s]+$/.test(value);
        }),
    emailCliente: yup.string()
        .test('email-valido', 'E-mail Inválido', (value) => {
            if (!value || value.length === 0) return true;
            return validaEmail(value);
        }),

    telefone: yup.string()
        .required('Telefone Obrigatório')
        .matches(/^(\(?\d{2}\)?\s?)?(\d{4,5}\-?\d{4})$/, 'Numero de Telefone Inválido, verifique o TELEFONE e tente novamente!'),

    telefoneComercial: yup.string()
        .test('telefone-comercial-format', 'Numero de Telefone Comercial Inválido, verifique o TELEFONE COMERCIAL e tente novamente!', (value) => {
            if (!value || value.length === 0) return true; // Permite campo vazio
            return /^(\(?\d{2}\)?\s?)?(\d{4,5}\-?\d{4})$/.test(value);
        }),

    cepCliente: yup.string()
        .required('CEP Obrigatório')
        .matches(/^[0-9]{5}-?[0-9]{3}$/, 'CEP inválido, verifique o CEP e tente novamente!'),

    enderecoCliente: yup.string()
        .required('Endereço Obrigatório')
        .test('not-ni', 'Campo pode ser vazio ou diferente de "NI"', (value) => {
            if (!value || value === 'NI') return true;
            return value.length > 0;
        })
        .test('valid-characters', 'Endereço contém caracteres inválidos', (value) => {
            if (!value || value === 'NI') return true;
            return /^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/.test(value);
        })
        .test('not-only-numbers', 'Endereço não pode conter apenas números', (value) => {
            if (!value || value === 'NI') return true;
            return isNaN(Number(value));
        }),

    numeroEnderecoCliente: yup.string()
        .required('Número Obrigatório')
        .test('not-ni-check', 'Campo deve ter conteúdo válido', (value) => {
            if (value === 'SN') return true;

            return value && value.length > 0;
        })
        .test('valid-format', 'Número deve começar com dígitos seguidos de letras ou símbolos', (value) => {
            if (!value || value === 'SN') return true;

            return /^\d+[A-Za-z\-\/]*$/.test(value);
        })
        .test('not-only-numbers', 'Número não pode conter apenas dígitos', (value) => {
            if (!value || value === 'SN') return true;

            return isNaN(Number(value));
        }),

    complementoCliente: yup.string()
        .test('has-content', 'Campo pode estar vazio', (value) => {
            if (!value || value.length === 0) return true;

            return value.length > 0;
        })
        .test('valid-characters', 'Complemento contém caracteres inválidos', (value) => {
            if (!value || value.length === 0) return true;
            return /^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/.test(value);
        })
        .test('not-only-numbers', 'Complemento Inválido, verifique o endereço e tente novamente!', (value) => {
            if (!value || value.length === 0) return true;
            return isNaN(Number(value));
        }),

    bairroCliente: yup.string().required('Bairro Obrigatório'),

    cidadeCliente: yup.string()
        .required('Cidade Obrigatória')
        .matches(/^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/, 'Cidade inválida'),

    estadoCliente: yup.string().required('Estado Obrigatório'),

    dataCriacaoCliente: yup.string()
        .required('Data de Criação Obrigatória')
});
 */


export const schema = yup.object().shape({
    // Identificação
    idClienteEmpresa: yup.string(),
    tipoCliente: yup.string(),
    dataCadastroCliente: yup.date(),
    // Dados Empresariais
    IECliente: yup.string(), // Inscrição Estadual
    IMCliente: yup.string(), // Inscrição Municipal
    cnaeCliente: yup.string(),
    // 1. CNPJ com validação real e explicativa
    cnpjCliente: yup.string()
        .required('CNPJ Obrigatório')
        .test('cnpj-valido', function (value) {
            if (!value) return true;
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length !== 14) {
                return this.createError({
                    message: `CNPJ incompleto (${digitos.length} dígitos). Deve conter exatamente 14 dígitos.`
                });
            }
            if (/^(\d)\1+$/.test(digitos)) {
                return this.createError({
                    message: 'CNPJ inválido: todos os números são repetidos.'
                });
            }
            if (!validarCNPJ(value)) {
                return this.createError({
                    message: 'CNPJ inválido. Verifique os números digitados.'
                });
            }
            return true;
        }),
    // 2. Razão Social (Permite letras, números, espaços e .,-&/)
    nomeClienteRazaoCliente: yup.string()
        .required('Razão Social Obrigatória')
        .test('razao-social-valida', function (value) {
            if (!value) return false;
            const invalidos = value.match(/[^A-Za-z0-9À-ÿ\s\.\,\-\&\/]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({
                    message: `Razão Social contém caracteres não permitidos: ${lista}`
                });
            }
            return true;
        }),
    // 3. Nome Fantasia (Permite letras, números, espaços e .,-&/)
    sobrenomeCliente: yup.string()
        .required('Nome Fantasia Obrigatório')
        .test('nome-fantasia-valido', function (value) {
            if (!value) return false;
            const invalidos = value.match(/[^A-Za-z0-9À-ÿ\s\.\,\-\&\/]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({
                    message: `Nome Fantasia contém caracteres não permitidos: ${lista}`
                });
            }
            return true;
        }),
    // 4. E-mail com mensagens detalhadas
    emailCliente: yup.string()
        .nullable()
        .test('validacao-email', function (value) {
            if (!value || value.trim().length === 0) return true;
            const email = value.trim();
            if (/\s/.test(email)) return this.createError({ message: 'O e-mail não pode conter espaços.' });
            if (!email.includes('@')) return this.createError({ message: 'E-mail deve conter "@" (ex: empresa@dominio.com).' });
            if (email.split('@').length > 2) return this.createError({ message: 'E-mail não pode ter mais de um "@".' });
            
            const [user, domain] = email.split('@');
            if (!user) return this.createError({ message: 'Informe o usuário antes do "@".' });
            if (!domain || !domain.includes('.') || domain.endsWith('.')) {
                return this.createError({ message: 'Domínio do e-mail inválido (ex: @empresa.com.br).' });
            }
            if (/[À-ÿ]/.test(email)) return this.createError({ message: 'E-mail não pode conter acentos.' });
            return true;
        }),
    // 5. Telefone Principal (Obrigatório, com DDD)
    telefone: yup.string()
        .required('Telefone Obrigatório')
        .test('validacao-telefone', function (value) {
            if (!value) return true;
            const digitos = String(value).replace(/\D/g, '');
            if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
                return this.createError({ message: 'Não inclua o código do país (+55). Digite apenas DDD e telefone.' });
            }
            if (digitos.length < 10) return this.createError({ message: `Telefone incompleto (${digitos.length} dígitos). Informe com DDD.` });
            if (digitos.length > 11) return this.createError({ message: `Telefone muito longo (${digitos.length} dígitos). Limite são 11 dígitos.` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'Telefone inválido: dígitos repetidos.' });
            if (digitos.startsWith('0')) return this.createError({ message: 'DDD inválido: não pode começar com 0.' });
            return true;
        }),
    // 6. Telefone Comercial (Opcional, mas se preenchido valida igual)
    telefoneComercial: yup.string()
        .nullable()
        .test('validacao-tel-comercial', function (value) {
            if (!value || value.trim().length === 0) return true;
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length < 10) return this.createError({ message: `Telefone comercial incompleto (${digitos.length} dígitos).` });
            if (digitos.length > 11) return this.createError({ message: `Telefone comercial com excesso de dígitos (${digitos.length} dígitos).` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'Telefone comercial inválido: dígitos repetidos.' });
            if (digitos.startsWith('0')) return this.createError({ message: 'DDD do telefone comercial não pode começar com 0.' });
            return true;
        }),
    // 7. CEP com detalhes
    cepCliente: yup.string()
        .required('CEP Obrigatório')
        .test('validacao-cep', function (value) {
            if (!value) return true;
            if (/[^0-9\-]/.test(value)) return this.createError({ message: 'O CEP deve conter apenas números e hífen.' });
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length < 8) return this.createError({ message: `CEP incompleto (${digitos.length} de 8 números).` });
            if (digitos.length > 8) return this.createError({ message: `CEP com excesso de números (${digitos.length} de 8 números).` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'CEP inválido: números repetidos.' });
            return true;
        }),
    // 8. Endereço
    enderecoCliente: yup.string()
        .required('Endereço Obrigatório')
        .test('endereco-valido', function (value) {
            if (!value || value === 'NI') return true;
            const invalidos = value.match(/[^A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({ message: `Endereço contém caracteres não permitidos: ${lista}` });
            }
            if (!isNaN(Number(value))) {
                return this.createError({ message: 'Endereço não pode conter apenas números.' });
            }
            return true;
        }),
    // 9. Número (CORRIGIDO: aceita números normais como 120, 45, 10A, SN)
    numeroEnderecoCliente: yup.string()
        .required('Número Obrigatório')
        .test('numero-valido', function (value) {
            if (!value) return false;
            if (value.trim().toUpperCase() === 'SN') return true; // Sem Número
            // Permite números normais (ex: 120) ou com complemento (ex: 120A, 45-B)
            if (!/^\d+[A-Za-z0-9\-\/]*$/.test(value.trim())) {
                return this.createError({
                    message: 'Número deve começar com dígitos (ex: 120, 10-A) ou "SN".'
                });
            }
            return true;
        }),
    // 10. Complemento (Opcional, mostra símbolos inválidos)
    complementoCliente: yup.string()
        .nullable()
        .default('')
        .test('complemento-valido', function (value) {
            if (!value || value.trim().length === 0) return true;
            const invalidos = value.match(/[^A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({ message: `Complemento contém caracteres não permitidos: ${lista}` });
            }
            return true;
        }),
    bairroCliente: yup.string().required('Bairro Obrigatório'),
    cidadeCliente: yup.string()
        .required('Cidade Obrigatória')
        .matches(/^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/, 'Cidade inválida'),
    estadoCliente: yup.string().required('Estado Obrigatório'),
    dataCriacaoCliente: yup.string()
        .required('Data de Criação Obrigatória')
});