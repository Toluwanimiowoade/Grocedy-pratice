export interface ReceiptInput {
  reference: string;
  amount: number;
  balanceAfter: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  provider: string;
  paidAt: Date;
}

export interface PdfGenerator {
  generateReceipt(input: ReceiptInput): Promise<Buffer>;
}
