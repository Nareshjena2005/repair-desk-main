const PDFDocument = require('pdfkit');

/**
 * Streams a professionally formatted invoice PDF directly to the HTTP response.
 * @param {import('http').ServerResponse} res
 * @param {object} invoice - populated Invoice document
 * @param {object} repair - populated RepairRequest document
 */
const generateInvoicePdf = (res, invoice, repair) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
  doc.pipe(res);

  // Header
  doc
    .fillColor('#8B5E3C')
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('RepairDesk', 50, 50);
  doc
    .fillColor('#2F2A25')
    .fontSize(10)
    .font('Helvetica')
    .text('Electronic Device Repair Management System', 50, 78)
    .text('support@repairdesk.example  |  +1 (555) 010-2030', 50, 92);

  doc
    .fontSize(18)
    .fillColor('#2F2A25')
    .font('Helvetica-Bold')
    .text('INVOICE', 400, 50, { align: 'right' });
  doc
    .fontSize(10)
    .font('Helvetica')
    .text(`Invoice #: ${invoice.invoiceNumber}`, 400, 75, { align: 'right' })
    .text(`Date: ${new Date(invoice.issuedDate).toLocaleDateString()}`, 400, 90, { align: 'right' })
    .text(`Ticket #: ${repair.ticketNumber}`, 400, 105, { align: 'right' });

  doc.moveTo(50, 130).lineTo(545, 130).strokeColor('#D8B892').stroke();

  // Bill to / device details
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#2F2A25').text('Bill To', 50, 145);
  doc
    .fontSize(10)
    .font('Helvetica')
    .text(repair.customerName, 50, 163)
    .text(repair.email, 50, 177)
    .text(repair.phone, 50, 191);

  doc.fontSize(12).font('Helvetica-Bold').text('Device Details', 320, 145);
  doc
    .fontSize(10)
    .font('Helvetica')
    .text(`${repair.deviceType} - ${repair.brand} ${repair.model}`, 320, 163)
    .text(`Status: ${repair.status}`, 320, 177);

  // Items table
  let y = 230;
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#fff');
  doc.rect(50, y, 495, 22).fill('#8B5E3C');
  doc.fillColor('#fff').text('Description', 60, y + 6);
  doc.text('Qty', 330, y + 6, { width: 40, align: 'right' });
  doc.text('Unit Price', 380, y + 6, { width: 70, align: 'right' });
  doc.text('Total', 460, y + 6, { width: 75, align: 'right' });

  y += 22;
  doc.font('Helvetica').fontSize(10).fillColor('#2F2A25');
  invoice.items.forEach((item, idx) => {
    const rowY = y + idx * 22;
    if (idx % 2 === 1) doc.rect(50, rowY, 495, 22).fill('#F8F5F1');
    doc.fillColor('#2F2A25');
    doc.text(item.description, 60, rowY + 6, { width: 260 });
    doc.text(String(item.quantity), 330, rowY + 6, { width: 40, align: 'right' });
    doc.text(`$${item.unitPrice.toFixed(2)}`, 380, rowY + 6, { width: 70, align: 'right' });
    doc.text(`$${item.total.toFixed(2)}`, 460, rowY + 6, { width: 75, align: 'right' });
  });

  y += invoice.items.length * 22 + 20;
  doc.moveTo(320, y).lineTo(545, y).strokeColor('#D8B892').stroke();
  y += 10;

  const summaryRow = (label, value, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 12 : 10);
    doc.text(label, 320, y, { width: 140 });
    doc.text(`$${value.toFixed(2)}`, 460, y, { width: 75, align: 'right' });
    y += 18;
  };

  summaryRow('Subtotal', invoice.subtotal);
  summaryRow(`Tax (${(invoice.taxRate * 100).toFixed(0)}%)`, invoice.taxAmount);
  if (invoice.discount) summaryRow('Discount', -invoice.discount);
  summaryRow('Grand Total', invoice.grandTotal, true);

  y += 20;
  doc
    .fontSize(9)
    .font('Helvetica')
    .fillColor('#6b6b6b')
    .text(`Payment Status: ${invoice.status}  |  Method: ${invoice.paymentMethod}`, 50, y);
  doc.text('Thank you for choosing RepairDesk. This is a system-generated invoice.', 50, y + 14);

  doc.end();
};

module.exports = generateInvoicePdf;
