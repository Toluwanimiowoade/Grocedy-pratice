import { HydratedDocument } from 'mongoose';
import { ledgerTransactionRepository } from '../../libs/repositories';
import { ILedgerTransaction, LedgerStatus, LedgerType } from '../../libs/types/ledger';
import { toObjectId } from '../../libs/utils';
import {
  ListTransactionsQuery,
  ListTransactionsResponse,
  TransactionDto,
} from './transactions.dto';

const toDto = (doc: HydratedDocument<ILedgerTransaction>): TransactionDto => ({
  id: String(doc._id),
  amount: doc.amount,
  type: doc.type as LedgerType,
  status: doc.status as LedgerStatus,
  reference: doc.reference,
  description: doc.description,
  createdAt: doc.createdAt,
});

export const listTransactions = async (
  userId: string,
  query: ListTransactionsQuery,
): Promise<ListTransactionsResponse> => {
  const { items, total, page, pageSize } = await ledgerTransactionRepository.listByUser({
    userId: toObjectId(userId),
    ...query,
  });
  return { items: items.map(toDto), total, page, pageSize };
};
