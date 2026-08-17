import { HydratedDocument, Types } from 'mongoose';
import { BaseRepository } from './base.repository';
import { LedgerTransactionModel } from '../models/LedgerTransaction';
import { ILedgerTransaction } from '../types/ledger';

export interface LedgerListQuery {
  userId: string | Types.ObjectId;
  page?: number;
  pageSize?: number;
}

export interface LedgerListResult {
  items: HydratedDocument<ILedgerTransaction>[];
  total: number;
  page: number;
  pageSize: number;
}

class LedgerTransactionRepository extends BaseRepository<ILedgerTransaction> {
  async listByUser({
    userId,
    page = 1,
    pageSize = 20,
  }: LedgerListQuery): Promise<LedgerListResult> {
    const filter = { userId };
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return { items, total, page, pageSize };
  }
}

export const ledgerTransactionRepository = new LedgerTransactionRepository(
  LedgerTransactionModel,
);
