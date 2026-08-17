import { Types } from 'mongoose';

export enum LedgerType {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
}

export enum LedgerStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export interface ILedgerTransaction {
  userId: Types.ObjectId;
  amount: number;
  type: LedgerType;
  reference: string;
  description: string;
  status: LedgerStatus;
  createdAt: Date;
}
