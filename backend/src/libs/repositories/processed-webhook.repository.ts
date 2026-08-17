import { HydratedDocument } from 'mongoose';
import { BaseRepository } from './base.repository';
import { ProcessedWebhookModel } from '../models/ProcessedWebhook';
import { IProcessedWebhook } from '../types/processed-webhook';

class ProcessedWebhookRepository extends BaseRepository<IProcessedWebhook> {
  findByReference(
    transactionReference: string,
  ): Promise<HydratedDocument<IProcessedWebhook> | null> {
    return this.model.findOne({ transactionReference }).exec();
  }
}

export const processedWebhookRepository = new ProcessedWebhookRepository(
  ProcessedWebhookModel,
);
