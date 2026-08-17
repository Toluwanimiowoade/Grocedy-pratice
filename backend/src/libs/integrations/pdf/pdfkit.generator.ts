import PDFDocument from 'pdfkit';
import { PdfGenerator, ReceiptInput } from './pdf.generator';

const money = (currency: string, amount: number): string =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(amount);

export class PdfKitGenerator implements PdfGenerator {
  async generateReceipt(input: ReceiptInput): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A5', margin: 40 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).font('Helvetica-Bold').text('Grocedy — Payment Receipt');
      doc.moveDown(0.4).fontSize(10).font('Helvetica')
        .text(`Reference: ${input.reference}`)
        .text(`Date: ${input.paidAt.toISOString()}`)
        .text(`Provider: ${input.provider}`);

      doc.moveDown(1).fontSize(12).font('Helvetica-Bold').text('Customer');
      doc.fontSize(10).font('Helvetica')
        .text(input.customerName)
        .text(input.customerEmail);

      doc.moveDown(1).fontSize(12).font('Helvetica-Bold').text('Summary');
      doc.fontSize(10).font('Helvetica')
        .text(`Amount funded: ${money(input.currency, input.amount)}`)
        .text(`New wallet balance: ${money(input.currency, input.balanceAfter)}`);

      doc.moveDown(2).fontSize(9).fillColor('#666')
        .text('Thank you for using Grocedy. This receipt was generated automatically.', {
          align: 'center',
        });

      doc.end();
    });
  }
}
