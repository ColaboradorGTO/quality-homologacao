import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ButtonTable } from '../../../../ButtonsTabela/ButtonTable';
import { MdOutlineLockOpen } from 'react-icons/md';
import { formatMoeda } from '../../../../../utils/formatMoeda';
import { Fragment, useRef, useState } from 'react';
import HeaderTable from '../../../../Tables/headerTable';
import { useReactToPrint } from "react-to-print";
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { toFloat } from '../../../../../utils/toFloat';

// Lista dos itens do pedido (somente leitura, igual ao legado do Compras ADM:
// os itens não podem ser alterados ou cancelados).
export const ActionListaPedidos = ({
  dadosDetalhePedido,
  dadosVisualizarPedido,
}) => {
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [rowSelection, setRowSelection] = useState(null);
  const dataTableRef = useRef();

  const onGlobalFilterChange = (e) => {
    setGlobalFilterValue(e.target.value);
  };

  const handlePrint = useReactToPrint({
    content: () => dataTableRef.current,
    documentTitle: 'Detalhes Pedidos',
  });

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({
      head: [['Nº', 'Categoria', 'Qtd', 'Unid', 'Ref', 'Descrição', 'Estrutura', 'Cor', 'Desc I', 'Desc II', 'Desc III', 'Vr Unit', 'Vr Venda', 'Total']],
      body: dados.map(item => [
        item.contador,
        item.DSCATEGORIAPEDIDO,
        item.QTDTOTAL,
        item.DSSIGLA,
        item.NUREF,
        item.DSPRODUTO,
        item.DSSUBGRUPOESTRUTURA,
        item.DSCOR,
        formatMoeda(item.DESC01),
        formatMoeda(item.DESC02),
        formatMoeda(item.DESC03),
        formatMoeda(item.VRUNITLIQDETALHEPEDIDO),
        formatMoeda(item.VRVENDADETALHEPEDIDO),
        formatMoeda(item.VRTOTALDETALHEPEDIDO),
      ]),
      horizontalPageBreak: true,
      horizontalPageBreakBehaviour: 'immediately'
    });
    doc.save('detalhes_pedidos.pdf');
  };

  const exportToExcel = () => {
    const header = ['Nº', 'Categoria', 'Qtd', 'Unid', 'Ref', 'Descrição', 'Estrutura', 'Cor', 'Desc I', 'Desc II', 'Desc III', 'Vr Unit', 'Vr Venda', 'Total'];
    const linhas = dados.map(item => [
      item.contador, item.DSCATEGORIAPEDIDO, item.QTDTOTAL, item.DSSIGLA, item.NUREF,
      item.DSPRODUTO, item.DSSUBGRUPOESTRUTURA, item.DSCOR, item.DESC01, item.DESC02,
      item.DESC03, item.VRUNITLIQDETALHEPEDIDO, item.VRVENDADETALHEPEDIDO, item.VRTOTALDETALHEPEDIDO,
    ]);
    const worksheet = XLSX.utils.aoa_to_sheet([header, ...linhas]);
    const workbook = XLSX.utils.book_new();
    worksheet['!cols'] = [
      { wpx: 70 }, { wpx: 150 }, { wpx: 70 }, { wpx: 70 }, { wpx: 100 }, { wpx: 250 }, { wpx: 150 },
      { wpx: 100 }, { wpx: 100 }, { wpx: 100 }, { wpx: 100 }, { wpx: 100 }, { wpx: 100 }, { wpx: 100 },
    ];
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Detalhes Pedidos');
    XLSX.writeFile(workbook, 'detalhes_pedidos.xlsx');
  };

  const dados = (dadosDetalhePedido || []).map((item, index) => ({
    contador: index + 1,
    IDDETPEDIDO: item.IDDETPEDIDO,
    DSCATEGORIAPEDIDO: item.DSCATEGORIAPEDIDO,
    QTDTOTAL: toFloat(item.QTDTOTAL),
    DSSIGLA: item.DSSIGLA,
    NUREF: item.NUREF,
    DSPRODUTO: item.DSPRODUTO,
    DESC01: toFloat(item.DESC01),
    DESC02: toFloat(item.DESC02),
    DESC03: toFloat(item.DESC03),
    VRUNITLIQDETALHEPEDIDO: toFloat(item.VRUNITLIQDETALHEPEDIDO),
    VRVENDADETALHEPEDIDO: toFloat(item.VRVENDADETALHEPEDIDO),
    STTRANSFORMADO: item.STTRANSFORMADO,
    DSSUBGRUPOESTRUTURA: item.DSSUBGRUPOESTRUTURA,
    DSCOR: item.DSCOR,
    IDANDAMENTO: item.IDANDAMENTO,
    VRTOTALDETALHEPEDIDO: toFloat(item.VRTOTALDETALHEPEDIDO),
    IDPEDIDO: item.IDPEDIDO,
  }));

  const colunasPedidos = [
    { field: 'contador', header: '#', body: row => <th>{row.contador}</th>, sortable: true },
    { field: 'DSCATEGORIAPEDIDO', header: 'Categoria', body: row => <th>{row.DSCATEGORIAPEDIDO}</th>, sortable: true },
    { field: 'QTDTOTAL', header: 'Qtd', body: row => <th>{row.QTDTOTAL}</th>, sortable: true },
    { field: 'DSSIGLA', header: 'Unid', body: row => <th>{row.DSSIGLA}</th>, sortable: true },
    { field: 'NUREF', header: 'Ref', body: row => <th>{row.NUREF}</th>, sortable: true },
    { field: 'DSPRODUTO', header: 'Descrição', body: row => <th>{row.DSPRODUTO}</th>, sortable: true },
    { field: 'DSSUBGRUPOESTRUTURA', header: 'Estrutura', body: row => <th>{row.DSSUBGRUPOESTRUTURA}</th>, sortable: true },
    { field: 'DSCOR', header: 'Cor', body: row => <th>{row.DSCOR}</th>, sortable: true },
    { field: 'DESC01', header: 'Desc I', body: row => <th>{formatMoeda(row.DESC01)}</th>, sortable: true },
    { field: 'DESC02', header: 'Desc II', body: row => <th>{formatMoeda(row.DESC02)}</th>, sortable: true },
    { field: 'DESC03', header: 'Desc III', body: row => <th>{formatMoeda(row.DESC03)}</th>, sortable: true },
    { field: 'VRUNITLIQDETALHEPEDIDO', header: 'Vr Unit', body: row => <th>{formatMoeda(row.VRUNITLIQDETALHEPEDIDO)}</th>, sortable: true },
    { field: 'VRVENDADETALHEPEDIDO', header: 'Vr Venda', body: row => <th>{formatMoeda(row.VRVENDADETALHEPEDIDO)}</th>, sortable: true },
    { field: 'VRTOTALDETALHEPEDIDO', header: 'Total', body: row => <th>{formatMoeda(row.VRTOTALDETALHEPEDIDO)}</th>, sortable: true },
    {
      field: 'opcoes',
      header: 'Opções',
      // Legado: cadeado desabilitado em todos os itens
      body: () => (
        <ButtonTable
          Icon={MdOutlineLockOpen}
          cor={"danger"}
          iconColor={"white"}
          iconSize={20}
          width="30px"
          height="30px"
          titleButton={"Item Não Pode Ser Alterado ou Cancelado"}
          disabledBTN={true}
        />
      ),
    },
  ];

  return (
    <Fragment>
      <div className="panel">
        <div className="panel-hdr">
          <h2>LISTA DOS ITENS DO PEDIDO Nº: {dadosVisualizarPedido?.[0]?.IDPEDIDO}</h2>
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
        <div className="panel-container" ref={dataTableRef}>
          <DataTable
            title="Pedidos"
            value={dados}
            globalFilter={globalFilterValue}
            size="small"
            sortOrder={-1}
            paginator={true}
            rows={10}
            rowsPerPageOptions={[10, 20, 50, 100]}
            selectionMode="single"
            selection={rowSelection}
            onSelectionChange={(e) => setRowSelection(e.value)}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Registros"
            filterDisplay="menu"
            showGridlines
            stripedRows
            emptyMessage={<div className="dataTables_empty">Nenhum resultado encontrado </div>}
          >
            {colunasPedidos.map(coluna => (
              <Column
                key={coluna.field}
                field={coluna.field}
                header={coluna.header}
                body={coluna.body}
                footer={coluna.footer}
                sortable={coluna.sortable}
                headerStyle={{ color: 'white', backgroundColor: "#7a59ad", border: '1px solid #e9e9e9', fontSize: '0.8rem' }}
                footerStyle={{ color: '#212529', backgroundColor: "#e9e9e9", border: '1px solid #ccc', fontSize: '0.8rem' }}
                bodyStyle={{ fontSize: '0.8rem' }}
              />
            ))}
          </DataTable>
        </div>
      </div>
    </Fragment>
  )
}
