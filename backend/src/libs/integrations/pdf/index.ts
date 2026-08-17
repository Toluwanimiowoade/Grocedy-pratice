import { PdfGenerator } from './pdf.generator';
import { PdfKitGenerator } from './pdfkit.generator';

export * from './pdf.generator';

let instance: PdfGenerator | null = null;

export const pdfGenerator = (): PdfGenerator => {
  if (!instance) instance = new PdfKitGenerator();
  return instance;
};
