import { Fragment, useRef, useState, useEffect, useMemo } from "react";
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { formatMoeda } from "../../../../utils/formatMoeda";
import { toFloat } from "../../../../utils/toFloat";
import HeaderTable from "../../../Tables/headerTable";
import { useReactToPrint } from "react-to-print";
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const ActionListaPreviaProduto = ({
    dadosItemPedidoCriar,
}) => {
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const dataTableRef = useRef();


    const onGlobalFilterChange = (e) => {
        setGlobalFilterValue(e.target.value);
    };

    const handlePrint = useReactToPrint({
        content: () => dataTableRef.current,
        documentTitle: 'Previa Produtos ',
    });

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.autoTable({
            head: [['Nº', 'Produto', 'TM', 'UN', 'Qtd', 'Vr. Custo', 'Vr Venda', 'Vr Total', 'Situação']],
            body: dados.map(item => [
                item.contador,
                item.DSPRODUTO,
                item.DSTAMANHO,
                item.UN,
                toFloat(item.QTDPRODUTO),
                formatMoeda(item.VRCUSTO),
                formatMoeda(item.VRVENDA),
                formatMoeda(item.VRTOTALCUSTO),
                item.STEDITADOCOMPRAS === 'True' ? 'PRODUTO ALTERADO' : 'PRODUTO SEM ALTERAÇÃO',
                item.STREPOSICAO == 'True' && 
                item.STMIGRADOSAP == 'True' ? 'PRODUTO REPOSIÇÃO / MIGRADO SAP' : 
                item.STREPOSICAO == 'True' && 
                item.STMIGRADOSAP != 'True' ? 'PRODUTO REPOSIÇÃO / NÃO MIGRADO SAP' : 
                item.STMIGRADOSAP == 'True' ? 
                item.STCADASTRO == 'True' && 
                item.IDPRODCADASTRO > 0 && 
                item.IDPRODCADASTRO != 'NULL' ? 'INCLUIDO PDV / MIGRADO SAP' : 'NÃO INCLUIDO PDV / NÃO MIGRADO SAP' : 
                item.STCADASTRO == 'True' && 
                item.IDPRODCADASTRO > 0 && 
                item.IDPRODCADASTRO != 'NULL' ? 'INCLUIDO PDV / NÃO MIGRADO SAP' : 'NÃO INCLUIDO PDV / NÃO MIGRADO SAP',
            ]),
            horizontalPageBreak: true,
            horizontalPageBreakBehaviour: 'immediately'
        });
        doc.save('previa_produtos.pdf');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(dados);
        const workbook = XLSX.utils.book_new();
        const header = ['Nº', 'Produto', 'TM', 'UN', 'Qtd', 'Vr. Custo', 'Vr Venda', 'Vr Total', 'Situação'];
        worksheet['!cols'] = [
            { wpx: 50, caption: 'Nº' },
            { wpx: 200, caption: 'Produto' },
            { wpx: 100, caption: 'TM' },
            { wpx: 100, caption: 'Qtd' },
            { wpx: 100, caption: 'Vr. Custo' },
            { wpx: 100, caption: 'Vr Venda' },
            { wpx: 100, caption: 'Vr Total' },
            { wpx: 100, caption: 'Situação' },
        ];
        XLSX.utils.sheet_add_aoa(worksheet, [header], { origin: 'A1' });
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Previa Produtos');
        XLSX.writeFile(workbook, 'previa_cadastro_produtos.xlsx');
    };



    const dados = dadosItemPedidoCriar?.map((item, index) => {
        const contador = index + 1;

        const idDetalhePedidoGrade = item?.IDDETALHEPEDIDOGRADE;
        const stProdutoCriado = item?.STDETALHEPRODUTOPEDIDOGERADO === 'True';

        const descProdutoPrimeiraParte = item?.DSPRODUTOANTES || '';
        const refProduto = item?.NUREFPROD || '';

        let siglaMaterialFabricacao = item?.DSSIGLATIPOTECIDO || item?.DSTIPOTECIDO || 'NENHUM';

        const descProdutoRestante = item?.DSPRODUTODEPOIS || '';

        let siglaCor = item?.DSSIGLACOR || item?.DSCOR || 'NENHUMA';

        const descFabricante = item?.DSFABRICANTE || '';
        const gradeProduto = item?.GRADE || '';
        const idGradeProduto = item?.IDTAMANHO;

        // No React, substitui a consulta ao Select2.
        const descUnidadeProduto = item?.UN || '';

        const vrUnitProdCad = Number(item?.VRUNIT || 0);
        const vrVendaProdCad = Number(item?.VRVENDA || 0);
        const qtdProdCad = Number(item?.QTDPRODUTO || 0);

        const stReposicao = item?.STREPOSICAO;

        const vrTotalUnit = vrUnitProdCad * qtdProdCad;

        const stReadOnly = stProdutoCriado;

        const msgStatus = stProdutoCriado ? 'PRÉVIA CRIADA' : 'PRÉVIA NÃO CRIADA';

        const colorStatus = stProdutoCriado ? 'info' : 'danger';

        if (siglaMaterialFabricacao === 'NENHUM') {
            siglaMaterialFabricacao = '';
        }

        if (siglaCor === 'NENHUMA') {
            siglaCor = '';
        }

        // Mesma composição do nome utilizada no jQuery.
        let nomeFinalProd = `${descProdutoPrimeiraParte} ${refProduto} ${siglaMaterialFabricacao} ${descProdutoRestante} ${siglaCor} ${descFabricante} ${gradeProduto}`;

        nomeFinalProd = nomeFinalProd
            .replace(/\s+/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase())
            .trim();

        return {
            contador,

            // Campos da composição do produto.
            DSPRODUTOANTES: descProdutoPrimeiraParte,
            NUREFPROD: refProduto,
            DSSIGLATIPOTECIDO: item?.DSSIGLATIPOTECIDO,
            DSTIPOTECIDO: item?.DSTIPOTECIDO,
            DSPRODUTODEPOIS: descProdutoRestante,
            DSSIGLACOR: item?.DSSIGLACOR,
            DSCOR: item?.DSCOR,
            DSFABRICANTE: descFabricante,

            // Campos principais da tabela.
            CODBARRAS: '',
            DSPRODUTO: nomeFinalProd,
            GRADE: gradeProduto,
            DSTAMANHO: gradeProduto,
            IDTAMANHO: idGradeProduto,
            STREPOSICAO: stReposicao,
            IDPRODCADASTRO: 'NULL',
            UN: descUnidadeProduto,
            QTDPRODUTO: qtdProdCad,
            VRUNIT: vrUnitProdCad,
            VRVENDA: vrVendaProdCad,
            VRTOTAL: vrTotalUnit,

            // Campos de controle da prévia.
            IDDETALHEPEDIDOGRADE: idDetalhePedidoGrade,
            STDETALHEPRODUTOPEDIDOGERADO: item?.STDETALHEPRODUTOPEDIDOGERADO,
            stProdutoCriado,
            stReadOnly,
            msgStatus,
            colorStatus,

            // Campos auxiliares.
            nomeFinalProd,
        };
    });


    const colunas = [
        {
            field: 'contador',
            header: 'Nº',
            body: row => (
                <span style={{ color: 'blue', fontSize: '11px' }}>
                    {row.contador}
                </span>
            ),
            sortable: true,
        },
        {
            field: 'DSPRODUTO',
            header: 'Produto',
            body: row => (
                <textarea
                    className="form-control"
                    title={row.DSPRODUTO}
                    rows={1}
                    value={row.DSPRODUTO}
                    readOnly={row.stReadOnly}
                    onChange={(e) => atualizarNomeProduto(row.contador, e.target.value)}
                    style={{ minWidth: '200px', fontSize: '12px' }}
                />
            ),
            sortable: true,
        },
        {
            field: 'GRADE',
            header: 'TM',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={row.GRADE}
                    readOnly
                />
            ),
        },
        {
            field: 'UN',
            header: 'UN',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={row.UN}
                    readOnly
                />
            ),
        },
        {
            field: 'QTDPRODUTO',
            header: 'Qtd',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={row.QTDPRODUTO}
                    readOnly
                />
            ),
        },
        {
            field: 'VRUNIT',
            header: 'Vr. Custo.',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={formatMoeda(row.VRUNIT)}
                    readOnly={row.stReadOnly}
                    onChange={(e) =>
                        atualizarCampoProduto(row.contador, 'VRUNIT', e.target.value)
                    }
                />
            ),
        },
        {
            field: 'VRVENDA',
            header: 'Vr. Venda',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={formatMoeda(row.VRVENDA)}
                    readOnly={row.stReadOnly}
                    onChange={(e) =>
                        atualizarCampoProduto(row.contador, 'VRVENDA', e.target.value)
                    }
                />
            ),
        },
        {
            field: 'VRTOTAL',
            header: 'Vr. Total',
            body: row => (
                <input
                    type="text"
                    className="form-control"
                    value={formatMoeda(row.VRTOTAL)}
                    readOnly
                />
            ),
        },
        {
            field: 'status',
            header: 'Status',
            body: row => (
                <span
                    className={`text-${row.colorStatus} fw-700`}
                    style={{ fontSize: '11px' }}
                >
                    {row.msgStatus}
                </span>
            ),
        },
    ]

    const atualizarNomeProduto = (contador, novoNome) => {
        setDados(prev =>
            prev.map(item =>
            item.contador === contador
                ? {
                    ...item,
                    DSPRODUTO: novoNome,
                    nomeFinalProd: novoNome,
                }
                : item
            )
        );
    };

    const atualizarCampoProduto = (contador, campo, valor) => {
        setDados(prev =>
            prev.map(item => {
            if (item.contador !== contador) return item;

            const valorNumerico = toFloat(valor);

            const atualizado = {
                ...item,
                [campo]: valorNumerico,
            };

            atualizado.VRTOTAL =
                Number(atualizado.VRUNIT || 0) *
                Number(atualizado.QTDPRODUTO || 0);

            return atualizado;
            })
        );
    };






    return (
        <Fragment>
            <div className="panel">
                <div className="panel-hdr">
                    <h2>PRÉVIA DOS PRODUTOS</h2>
                </div>
                <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>
                    <HeaderTable
                        globalFilterValue={globalFilterValue}
                        onGlobalFilterChange={onGlobalFilterChange}
                        handlePrint={handlePrint}
                        exportToExcel={exportToExcel}
                        exportToPDF={exportToPDF}
                    />

                </div>
                <div className="card" ref={dataTableRef}>
                    <DataTable
                        title="Vendas por Loja"
                        value={dados}
                        size="small"
                        globalFilter={globalFilterValue}
                        paginator={true}
                        rows={10}
                        rowsPerPageOptions={[10, 100, 500, 1000, dados.length]}
                        sortOrder={-1}
                        showGridlines
                        stripedRows
                        emptyMessage={<div className="dataTables_empty">Nenhum resultado encontrado</div>}
                    >
                        {colunas.map(coluna => (
                            <Column
                                key={coluna.field}
                                field={coluna.field}
                                header={coluna.header}
                                body={coluna.body}
                                footer={coluna.footer}
                                sortable={coluna.sortable}
                                headerStyle={{ color: 'white', backgroundColor: "#7a59ad", border: '1px solid #e9e9e9', fontSize: '0.8rem' }}
                                footerStyle={{ color: 'white', backgroundColor: "#7a59ad", border: '1px solid #e9e9e9', fontSize: '0.8rem' }}
                                bodyStyle={{ fontSize: '0.688rem' }}

                            />
                        ))}
                    </DataTable>
                </div>

            </div>
        </Fragment>
    )
}