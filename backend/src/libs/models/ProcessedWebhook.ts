import { Schema, model, Model } from 'mongoose';
import { IProcessedWebhook, WebhookProvider, WebhookStatus } from '../types/processed-webhook';

const processedWebhookSchema = new Schema<IProcessedWebhook>(
  {
    provider: { type: String, enum: Object.values(WebhookProvider), required: true, trim: true },
    transactionReference: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: Object.values(WebhookStatus), required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const ProcessedWebhookModel: Model<IProcessedWebhook> = model<IProcessedWebhook>(
  'ProcessedWebhook',
  processedWebhookSchema,
);
