import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { Readable } from 'stream';

export interface ChargeData {
  id: number;
  clientName: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  paymentMethod?: string;
}

export interface ClientData {
  id: number;
  name: string;
  email: string;
  phone: string;
  totalCharges: number;
  totalPaid: number;
  totalPending: number;
}

/**
 * Gerar relatório em PDF
 */
export async function generateChargesPDF(charges: ChargeData[], title: string = 'Relatório de Cobranças') {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Cabeçalho
    doc.fontSize(20).font('Helvetica-Bold').text(title, { align: 'center' });
    doc.fontSize(10).font('Helvetica').text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, { align: 'center' });
    doc.moveDown();

    // Tabela
    const tableTop = doc.y;
    const col1 = 50;
    const col2 = 150;
    const col3 = 250;
    const col4 = 350;
    const col5 = 450;

    // Cabeçalho da tabela
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Cliente', col1, tableTop);
    doc.text('Valor', col2, tableTop);
    doc.text('Vencimento', col3, tableTop);
    doc.text('Status', col4, tableTop);
    doc.text('Pago em', col5, tableTop);

    // Linha de separação
    doc.moveTo(col1, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    // Dados
    doc.fontSize(9).font('Helvetica');
    let y = tableTop + 25;

    charges.forEach((charge) => {
      const statusText = {
        pending: 'Pendente',
        paid: 'Pago',
        overdue: 'Atrasado'
      }[charge.status];

      const statusColor = {
        pending: '#f59e0b',
        paid: '#10b981',
        overdue: '#ef4444'
      }[charge.status];

      doc.text(charge.clientName, col1, y);
      doc.text(`R$ ${charge.amount.toFixed(2)}`, col2, y);
      doc.text(charge.dueDate, col3, y);
      doc.fillColor(statusColor).text(statusText, col4, y);
      doc.fillColor('black').text(charge.paidDate || '-', col5, y);

      y += 20;

      if (y > 750) {
        doc.addPage();
        y = 50;
      }
    });

    // Rodapé
    doc.fontSize(8).fillColor('#999').text('Gestor de Cobranças WhatsApp', 50, doc.page.height - 50, { align: 'center' });

    doc.end();
  });
}

/**
 * Gerar relatório em Excel
 */
export async function generateChargesExcel(charges: ChargeData[], title: string = 'Relatório de Cobranças') {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Cobranças');

  // Cabeçalho
  worksheet.columns = [
    { header: 'Cliente', key: 'clientName', width: 25 },
    { header: 'Valor', key: 'amount', width: 15 },
    { header: 'Vencimento', key: 'dueDate', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Pago em', key: 'paidDate', width: 15 },
    { header: 'Método', key: 'paymentMethod', width: 15 }
  ];

  // Estilo do cabeçalho
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0ea5e9' } };

  // Adicionar dados
  charges.forEach((charge) => {
    const row = worksheet.addRow({
      clientName: charge.clientName,
      amount: charge.amount,
      dueDate: charge.dueDate,
      status: {
        pending: 'Pendente',
        paid: 'Pago',
        overdue: 'Atrasado'
      }[charge.status],
      paidDate: charge.paidDate || '-',
      paymentMethod: charge.paymentMethod || '-'
    });

    // Colorir status
    const statusCell = row.getCell('status');
    if (charge.status === 'paid') {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFd1fae5' } };
      statusCell.font = { color: { argb: 'FF059669' } };
    } else if (charge.status === 'overdue') {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFfee2e2' } };
      statusCell.font = { color: { argb: 'FFdc2626' } };
    } else {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFfef3c7' } };
      statusCell.font = { color: { argb: 'FFb45309' } };
    }

    // Formatar valor
    row.getCell('amount').numFmt = 'R$ #,##0.00';
  });

  // Adicionar resumo
  const summaryRow = worksheet.addRow({});
  summaryRow.getCell('clientName').value = 'TOTAL';
  summaryRow.getCell('clientName').font = { bold: true };
  summaryRow.getCell('amount').value = charges.reduce((sum, c) => sum + c.amount, 0);
  summaryRow.getCell('amount').font = { bold: true };
  summaryRow.getCell('amount').numFmt = 'R$ #,##0.00';

  return workbook.xlsx.writeBuffer();
}

/**
 * Gerar relatório de clientes em Excel
 */
export async function generateClientsExcel(clients: ClientData[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Clientes');

  // Cabeçalho
  worksheet.columns = [
    { header: 'Nome', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 25 },
    { header: 'Telefone', key: 'phone', width: 15 },
    { header: 'Total Cobranças', key: 'totalCharges', width: 15 },
    { header: 'Total Pago', key: 'totalPaid', width: 15 },
    { header: 'Total Pendente', key: 'totalPending', width: 15 }
  ];

  // Estilo do cabeçalho
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0ea5e9' } };

  // Adicionar dados
  clients.forEach((client) => {
    const row = worksheet.addRow({
      name: client.name,
      email: client.email,
      phone: client.phone,
      totalCharges: client.totalCharges,
      totalPaid: client.totalPaid,
      totalPending: client.totalPending
    });

    // Formatar valores
    row.getCell('totalPaid').numFmt = 'R$ #,##0.00';
    row.getCell('totalPending').numFmt = 'R$ #,##0.00';
  });

  // Adicionar resumo
  const summaryRow = worksheet.addRow({});
  summaryRow.getCell('name').value = 'TOTAL';
  summaryRow.getCell('name').font = { bold: true };
  summaryRow.getCell('totalCharges').value = clients.reduce((sum, c) => sum + c.totalCharges, 0);
  summaryRow.getCell('totalCharges').font = { bold: true };
  summaryRow.getCell('totalPaid').value = clients.reduce((sum, c) => sum + c.totalPaid, 0);
  summaryRow.getCell('totalPaid').font = { bold: true };
  summaryRow.getCell('totalPaid').numFmt = 'R$ #,##0.00';
  summaryRow.getCell('totalPending').value = clients.reduce((sum, c) => sum + c.totalPending, 0);
  summaryRow.getCell('totalPending').font = { bold: true };
  summaryRow.getCell('totalPending').numFmt = 'R$ #,##0.00';

  return workbook.xlsx.writeBuffer();
}

/**
 * Gerar CSV de cobranças
 */
export function generateChargesCSV(charges: ChargeData[]): string {
  const headers = ['Cliente', 'Valor', 'Vencimento', 'Status', 'Pago em', 'Método'];
  const rows = charges.map((charge) => [
    charge.clientName,
    charge.amount.toFixed(2),
    charge.dueDate,
    {
      pending: 'Pendente',
      paid: 'Pago',
      overdue: 'Atrasado'
    }[charge.status],
    charge.paidDate || '-',
    charge.paymentMethod || '-'
  ]);

  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

  return csv;
}
