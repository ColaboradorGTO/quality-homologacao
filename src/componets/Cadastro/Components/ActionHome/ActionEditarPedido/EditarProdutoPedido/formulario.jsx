import { Fragment } from "react"
import Select from 'react-select';
import { useIncluirProduto } from "./hooks/useIncluirProduto";
import { FooterModal } from "../../../../../Modais/FooterModal/footerModal";
import { ButtonTypeModal } from "../../../../../Buttons/ButtonTypeModal";
import { useForm, Controller } from "react-hook-form";
import { schema } from "./schema/useEditarProdutoSchema";
import FormField from "../../../../../Formularios/FormField";
import { formatarMoeda, formatMoeda } from "../../../../../../utils/formatMoeda";
import { SelectList } from "../../../../../Buttons/menuList";
import { AlertError } from "../../../../../Inputs/alertError";
import { ActionListaPreviaProduto } from "../../actionListaPreviaProdutos";
import { toFloat } from "../../../../../../utils/toFloat";
 

export const FormularioEditarProdutoPedido = ({
    usuarioLogado,
    optionsModulos,
    handleClose,
    dadosDetalhePedido,
    setDadosDetalhePedido,
    dadosDetalheGradePedido,
    dadosPedidosDetalhe,
    dadosVisualizarPedido,
    dadosItemPedidoCriar,
    checkboxIntermediario,
    handleClickEditarPedido
}) => {
    const { register, handleSubmit, formState: { errors }, clearErrors, setError, control } = useForm({
        mode: "onChange"
    });
    const {
        descricaoProduto,
        setDescricaoProduto,
        obsProduto, 
        setObsProduto,
        vrCusto,
        setVrCusto,
        vrVenda,
        setVrVenda,
        quantidade,
        setQuantidade,
        quantidadeCaixa,
        setQuantidadeCaixa,
        referencia,
        setReferencia,
        fabricanteSelecionado,
        setFabricanteSelecionado,
        unidadeSelecionada,
        setUnidadeSelecionada,
        corSelecionada,
        setCorSelecionada,
        tipoTecidoSelecionado,
        setTipoTecidoSelecionado,
        categoriaGradeSelecionada,
        setCategoriaGradeSelecionada,
        categoriaSelecionada,
        setCategoriaSelecionada,
        estruturaSelecionada,
        setEstruturaSelecionada,
        estiloSelecionado,
        setEstiloSelecionado,
        localExposicaoSelecionado,
        setLocalExposicaoSelecionado,
        ecommerceSelecionado,
        setEcommerceSelecionado,
        redeSocialSelecionada,
        setRedeSocialSelecionada,
        fornecedor, 
        setFornecedor,
        tipoProdutoSelecionado, 
        setTipoProdutoSelecionado,
        ncmSelecionado, 
        setNcmSelecionado,
        tipoFiscalSelecionado,
        setTipoFiscalSelecionado,
        estoque, 
        setEstoque,
        dadosCores,
        dadosUnidadeMedida,
        dadosTipoTecidos,
        dadosCategoriaPedidos,
        dadosCategoriaPedido,
        dadosSubGrupoProduto,
        dadosFabricantePedido,
        dadosLocalExposicao,
        dadosGrade,
        dadosPedidoGrade,
        dadosVinculoEstiloGrupo,
        dadosNCM ,
        dadosTipoProdutos,
        dadosTipoFiscalProdutos,
        optionsTipoPedido,
        optionsReposicao,
        atualiza_valor_QtdUnit,
        formatarNumero,
        converterParaNumero,
        validarGradeamento,
        montarPayloadGrade,
        handleChangeQuantidade,
        calcularDistribuicao,
        errosValidacao,
        setErrosValidacao,
        quantidadePorTamanho,
        setQuantidadePorTamanho,
        isDiversos,
        getInputStateGrade,
        onSubmit,
    } = useIncluirProduto({ 
        usuarioLogado, 
        optionsModulos, 
        handleClose,
        dadosDetalhePedido, 
        setDadosDetalhePedido, 
        dadosDetalheGradePedido, 
        dadosPedidosDetalhe, 
        dadosVisualizarPedido, 
        checkboxIntermediario,
        handleClickEditarPedido 
    });

    const distribuicao = calcularDistribuicao();

    const handleValidatedSubmit = async () => {
        try {
            const dadosParaValidar = {
                qtd: quantidade,
                qtdCaixa: quantidadeCaixa,
                referenciaProduto: referencia,
                unidadeProduto: unidadeSelecionada,
                corProduto: corSelecionada,
                tipoProduto: tipoTecidoSelecionado,
                categoriaProduto: categoriaGradeSelecionada,
                localExposicaoProduto: localExposicaoSelecionado,
                ecommerceProduto: ecommerceSelecionado,
                redeSocialProduto: redeSocialSelecionada,
                descricaoProdutoPedido: descricaoProduto,
                vrHojeCusto: vrCusto,
                vrVendaHoje: vrVenda,
    
            }

            await schema.validate(dadosParaValidar, { abortEarly: false });
            
            await onSubmit();

        } catch (validationError) {
            clearErrors();


            if (validationError.inner && validationError.inner.length > 0) {
                validationError.inner.forEach(error => {
                    if (error.path) {
                        setError(error.path, {
                            type: 'manual',
                            message: error.message
                        });
                    }
                });
            }
           
            const errorMessages = validationError.errors || [validationError.message];
            console.log(`Erro de validação:\n${errorMessages.join('\n')}`);
        }
    }

    const menuHeaderStyle = {
        padding: "8px 12px",
        background: "#7a59ad",
        color: "#ffffff",
        fontSize: "14px",
    };

    const formatSelectGroup = (data) => {
        const grupos = {};

        data.forEach((item) => {
            if (!grupos[item.DS_GRUPO]) {
                grupos[item.DS_GRUPO] = {
                    label: item.DS_GRUPO,
                    options: []
                };
            }

            grupos[item.DS_GRUPO].options.push({
                value: item.ID_ESTRUTURA,
                label: item.ESTRUTURA,
                id: item.ID_GRUPO,
                original: item
            });
        });
      
        return Object.values(grupos);
    };

    const formatSelectCor = (data = []) => {
        const grupos = new Map();

        data.forEach((item) => {
            const {
            ID_COR,
            DS_COR,
            ID_GRUPOCOR,
            DS_GRUPOCOR,
            DSSIGLA,
            STBLOQUEADOPARACADASTROPRODUTONOVO
            } = item;

            const nomeCor = (DS_COR || "").trim();
            const nomeCorUpper = nomeCor.toUpperCase();

            const bloqueadaPorNome = nomeCorUpper === "NENHUM" || nomeCorUpper === "NENHUMA";
            const bloqueadaPorFlag = String(STBLOQUEADOPARACADASTROPRODUTONOVO) === "True";
            const isDisabled = bloqueadaPorNome || bloqueadaPorFlag;

            const sigla = (DSSIGLA || "").trim();
            const labelCor = sigla ? `${nomeCor} - ${sigla}` : nomeCor;

            const groupKey = String(ID_GRUPOCOR ?? "SEM_GRUPO");
            if (!grupos.has(groupKey)) {
            grupos.set(groupKey, {
                label: String(DS_GRUPOCOR || "SEM GRUPO").toUpperCase(),
                options: []
            });
            }

            grupos.get(groupKey).options.push({
            value: ID_COR,
            label: labelCor,
            isDisabled,
            original: item
            });
        });

        return Array.from(grupos.values());
    };

    const formatSelectMaterial = (data = []) => {
        const opcoesBloqueadas = ["NENHUM", "NENHUMA"];
        const optionsAtivas = [];
        const optionsBloqueadas = [];

        data.forEach((item) => {
            const {
            IDTPTECIDO,
            DSTIPOTECIDO,
            DSSIGLA,
            STBLOQUEADOPARACADASTROPRODUTONOVO
            } = item;

            const nomeMaterial = (DSTIPOTECIDO || "").trim();
            const nomeMaterialUpper = nomeMaterial.toUpperCase();

            const bloqueadaPorNome = opcoesBloqueadas.includes(nomeMaterialUpper);
            const bloqueadaPorFlag = String(STBLOQUEADOPARACADASTROPRODUTONOVO) === "True";
            const isDisabled = bloqueadaPorNome || bloqueadaPorFlag;

            const sigla = (DSSIGLA || "").trim();
            const labelMaterial = sigla ? `${nomeMaterial} - ${sigla}` : nomeMaterial;

            const option = {
                value: IDTPTECIDO,
                label: labelMaterial,
                isDisabled,
                color: isDisabled ? "#f63c97" : undefined,
                original: item
            };

            if (isDisabled) {
            optionsBloqueadas.push(option);
            } else {
            optionsAtivas.push(option);
            }
        });

        return [...optionsAtivas, ...optionsBloqueadas];
    }; 

    

    return (
        <Fragment>
            <form onSubmit={handleSubmit(handleValidatedSubmit)}>
                <div className="form-group">
                    <div className="row">
                        <div className="col-sm-6 col-lx-6">
                             <Controller
                                name="fornecedorPedido"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Fonecedor"}
                                        name="fornecedorPedido"
                                        type="text"
                                        value={fornecedor}
                                        onChange={(e) => setFornecedor(e.target.value)}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        readOnly
                                    />

                                )}
                            />
                        </div>
                    
                        <div className="col-sm-6 col-lx-6">
                            <label className="form-label" htmlFor="nofab">Fabricante</label>

                            <Select
                                id={"fabricanteProduto"}
                                value={fabricanteSelecionado}
                                options={dadosFabricantePedido.map((item) => {
                                    return {
                                        value: item.IDFABRICANTE,
                                        label: `${item.IDFABRICANTE} - ${item.DSFABRICANTE}`
                                    }
                                })}
                                onChange={(e) => setFabricanteSelecionado(e)}
                                // isDisabled={true}
                            />
                        </div>
                    </div>
                </div>
                <div className="form-group">
                    <div className="row">
                        <div className="col-sm-6 col-xl-3">
                            <Controller
                                name="descricaoProdutoPedido"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Descrição Produto"}
                                        name="descricaoProdutoPedido"
                                        type="text"
                                        value={descricaoProduto}
                                        onChange={(e) => setDescricaoProduto(e.target.value)}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        
                                    />

                                )}
                            />
                        </div>
                  
                        <div className="col-sm-6 col-xl-3">
                            <Controller
                                name="obsProdutoPedido"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Obs Produto"}
                                        name="obsProdutoPedido"
                                        type="text"
                                        value={obsProduto}
                                        onChange={(e) => setObsProduto(e.target.value)}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        
                                    />

                                )}
                            />
                        </div>

                    </div>
                </div>
                <div className="form-group">
                    <div className="row">
                      
                        <div className="col-sm-6 col-xl-4">
                            <Controller
                                name="qtd"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Quantidade"}
                                        name="qtd"
                                        type="text"
                                        value={quantidade}
                                        onChange={(e) => {
                                            setQuantidade(e.target.value);
                                            atualiza_valor_QtdUnit();
                                        }}

                                        errors={errors}
                                        clearErrors={clearErrors}
                                    />
                                )}
                            />
                        </div>
                     
                        <div className="col-sm-6 col-xl-4">
                            <Controller
                                name="referenciaProduto"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Referência"}
                                        name="referenciaProduto"
                                        type="text"
                                        value={referencia}
                                        onChange={(e) => setReferencia(e.target.value)}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        
                                    />
                                )}
                            />
                        </div>

                        <div className="col-sm-6 col-xl-4">
                            <label className="form-label" htmlFor="tpunid">Unidade</label>
                            <Select
                                id={"unidadeProduto"}
                                value={unidadeSelecionada}
                                options={dadosUnidadeMedida.map((item) => {
                                    return {
                                        value: item.IDUNIDADEMEDIDA,
                                        label: item.DSSIGLA
                                    }
                                })}
                                onChange={(e) => setUnidadeSelecionada(e)}
                                isDisabled
                            />
                        </div>
                    </div>
                </div>
                
                <div className="form-group">
                    <div className="row">
                        <div className="col-sm-6 col-xl-4">
                            <label className="form-label" htmlFor="tpcor">Cor</label>
                            <SelectList
                                id={"corProduto"}
                                value={corSelecionada}
                                options={formatSelectCor(dadosCores)}
                                menuHeaderTitle={"Selecione"}
                                menuHeaderStyle={menuHeaderStyle}
                                onChange={(e) => setCorSelecionada(e)}
                                getOptionDisabled={(option) => !!option.isDisabled}
                                styles={{
                                    option: (base, state) => ({
                                    ...base,
                                    color: state.data?.isDisabled ? "#f63c97" : base.color,
                                    cursor: state.data?.isDisabled ? "not-allowed" : "pointer"
                                    }),
                                    singleValue: (base, state) => ({
                                    ...base,
                                    color: state.data?.isDisabled ? "#f63c97" : base.color
                                    })
                                }}
                            />
                        </div>
                        <div className="col-sm-6 col-xl-4">
                            <label className="form-label" htmlFor="tptecido">Tipo de Material</label>
                            <SelectList
                                id={"tipoTecidoProduto"}
                                value={tipoTecidoSelecionado}
                                options={formatSelectMaterial(dadosTipoTecidos)}
                                menuHeaderTitle={"Selecione"}
                                menuHeaderStyle={menuHeaderStyle}
                                onChange={(e) => setTipoTecidoSelecionado(e)}
                                getOptionDisabled={(option) => !!option.isDisabled}
                                styles={{
                                    option: (base, state) => ({
                                    ...base,
                                    color: state.data?.isDisabled ? "#f63c97" : base.color,
                                    cursor: state.data?.isDisabled ? "not-allowed" : "pointer",
                                    fontSize: "13px"
                                    }),
                                    singleValue: (base, state) => ({
                                    ...base,
                                    color: state.data?.isDisabled ? "#f63c97" : base.color
                                    })
                                }}
                            />
                        </div>

                        <div className="col-sm-6 col-xl-4">
                            <label className="form-label" htmlFor="categoriaGradeProduto">Categoria Grade</label>
                            <SelectList
                                id={"categoriaGradeProduto"}
                                value={categoriaGradeSelecionada}
                                options={dadosCategoriaPedido?.map((item) => {
                                    return {
                                        value: item.IDCATEGORIAPEDIDO,
                                        label: ` ${item.DSCATEGORIAPEDIDO}`
                                    }
                                })}
                                menuHeaderTitle={"Selecione"}
                                menuHeaderStyle={menuHeaderStyle}
                                onChange={(e) => setCategoriaGradeSelecionada(e)}
                                
                            />
                            {errors.categoriaGradeProduto && (
                                <AlertError
                                    error={errors.categoriaGradeProduto}
                                    onClose={clearErrors}
                                    fieldName="categoriaGradeProduto"
                                />
                            )} 
                        </div>
                        <div className="col-sm-4 col-xl-3">
                            <label className="form-label" htmlFor="estruturaProduto">Estrutura</label>

                            <SelectList
                                id={"estruturaProduto"}
                                value={estruturaSelecionada}
                                options={formatSelectGroup(dadosSubGrupoProduto)}
                                menuHeaderTitle={"Selecione"}
                                menuHeaderStyle={menuHeaderStyle}
                                onChange={(e) => setEstruturaSelecionada(e)}
                                styles={{
                                    option: (base) => ({
                                        ...base,
                                        fontSize: "14px"
                                    })
                                }}
                                isDisabled={true}
                            />
                        </div>

                        <div className="col-sm-4 col-xl-2">
                            <label className="form-label" htmlFor="estiloProduto">Estilo</label>
                            <Select
                                id={"estiloProduto"}
                                value={estiloSelecionado}
                                options={dadosVinculoEstiloGrupo.map((item) => {
                                    return {
                                        value: item.IDESTILO,
                                        label: `${item.IDESTILO} - ${item.DSESTILO}`
                                    }
                                })}
                                onChange={(e) => setEstiloSelecionado(e)}
                               
                            />

                        </div>
                    </div>
                </div>
                <div className="form-group">
                    <div className="row">
                        <div className="col-sm-6 col-xl-6">
                            <label className="form-label" htmlFor="tpcatprod">Categorias</label>
                            <Select
                                id={"CategoriaProduto"}
                                value={categoriaSelecionada}
                                options={dadosCategoriaPedidos.map((item) => {
                                    return {
                                        value: item.IDCATEGORIAS,
                                        label: `${item.IDCATEGORIAS} - ${item.DSCATEGORIAS} - ${item.TPCATEGORIAS}`
                                    }
                                })}
                                onChange={(e) => setCategoriaSelecionada(e)}
                            
                            />
                        </div>
                                
                        <div className="col-sm-6 col-xl-6">
                            <Controller
                                name="estoqueIdeal"
                                control={control}
                                render={({ field }) => (
                                    <FormField
                                        label={"Estoque Ideal"}
                                        name="estoqueIdeal"
                                        type="text"
                                        value={toFloat(estoque)}
                                        onChange={(e) => setEstoque(e.target.value)}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        
                                    />
                                )}
                            />
                        </div>
                    </div>
                </div>
                <div className="form-group">
                    <div className="row">
                        <div className="col-sm-6 col-xl-2">
                            <label className="form-label" htmlFor="tpncm">NCM</label>
                            <Select
                                className="basic-single"
                                classNamePrefix="select"
                                name="ncmProduto"
                                options={[
                                    { value: '', label: 'Selecione...' },
                                    ...dadosNCM?.map((item) => {
                                        return {
                                            value: item.NUNCM,
                                            label: item.NUNCM
                                        }
                                    })]}
                                value={ncmSelecionado}
                                onChange={(e) => {
                                    setNcmSelecionado(e)
                                    clearErrors('ncmProduto')
                                }}
                            />
                            {errors.ncmProduto && (
                                <AlertError
                                    error={errors.ncmProduto}
                                    onClose={clearErrors}
                                    fieldName="ncmProduto"
                                />
                            )}
                        </div>

                        <div className="col-sm-6 col-xl-3">
                            <label className="form-label" htmlFor="tpprod">Tipo Produto</label>
                            <Select
                                className="basic-single"
                                classNamePrefix="select"
                                name="tipoProduto"
                                options={[
                                    { value: '', label: 'Selecione...' },
                                    ...dadosTipoProdutos.map((item) => {
                                        return {
                                            value: item.IDTIPOPRODUTO,
                                            label: `${item.CODTIPOPRODUTO} - ${item.DSTIPOPRODUTO}`
                                        }
                                    })]}
                                value={tipoProdutoSelecionado}
                                onChange={(e) => {
                                    setTipoProdutoSelecionado(e)
                                    clearErrors('tipoProduto')
                                }}
                            />
                            {errors.tipoProduto && (
                                <AlertError
                                    error={errors.tipoProduto}
                                    onClose={clearErrors}
                                    fieldName="tipoProduto"
                                />
                            )}
                        </div>

                         <div className="col-sm-6 col-xl-8">
                            <label className="form-label" htmlFor="tpfiscal">Tipo Fiscal</label>
                            <Select
                                className="basic-single"
                                classNamePrefix="select"
                                name="tipoFiscalProduto"
                                options={[
                                    { value: '', label: 'Selecione...' },
                                    ...dadosTipoFiscalProdutos?.map((item) => {
                                        return {
                                            value: item.IDTIPOFISCALPRODUTO,
                                            label: `${item.CODTIPOFISCALPRODUTO} - ${item.DSTIPOFISCALPRODUTO}`
                                        }
                                    })]}
                                value={tipoFiscalSelecionado}
                                onChange={(e) => {
                                    setTipoFiscalSelecionado(e)
                                    clearErrors('tipoFiscalProduto')
                                }}
                            />
                            {errors.tipoFiscalProduto && (
                                <AlertError
                                    error={errors.tipoFiscalProduto}
                                    onClose={clearErrors}
                                    fieldName="tipoFiscalProduto"
                                />
                            )}
                        </div>
                    
                       
                    </div>
                </div>
              
         

                <ActionListaPreviaProduto dadosItemPedidoCriar={dadosItemPedidoCriar}/> 
                 
             
                <FooterModal
                    ButtonTypeFechar={ButtonTypeModal}
                    onClickButtonFechar={handleClose}
                    textButtonFechar={"Fechar"}
                    corFechar={"secondary"}

                    ButtonTypeCadastrar={ButtonTypeModal}
                    onClickButtonCadastrar={handleValidatedSubmit}
                    textButtonCadastrar={"Atualizar"}
                    corCadastrar={"success"}
                    loadingTextCadastrar={"Atualizando..."}
                    autoLoadingCadastrar={true}
                />
            </form>
        </Fragment>
    )
}

/* 
    Preciso que seja feita uma analises
    de tudo que a function cadastrar_produto_pedido() para que possa fazer em react
    preste atenção ignore a sintax quero apenas focar nas lógicas e validações
    porém continue o que já comecei em react js mantendo o padrão que já comecei
    
*/