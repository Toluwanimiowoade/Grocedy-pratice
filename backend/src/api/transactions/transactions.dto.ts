import { LedgerStatus, LedgerType } from '../../libs/types/ledger';

export interface TransactionDto {
  id: string;
  amount: number;
  type: LedgerType;
  status: LedgerStatus;
  reference: string;
  description: string;
  createdAt: Date;
}

export interface ListTransactionsQuery {
  page?: number;
  pageSize?: number;
}

export interface ListTransactionsResponse {
  items: TransactionDto[];
  total: number;
  page: number;
  pageSize: number;
}
