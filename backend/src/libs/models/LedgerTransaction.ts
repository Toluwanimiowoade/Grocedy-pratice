import { Schema, model, Model } from 'mongoose';
import { ILedgerTransaction, LedgerStatus, LedgerType } from '../types/ledger';

const ledgerTransactionSchema = new Schema<ILedgerTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: Object.values(LedgerType), required: true },
    reference: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: { type: String, enum: Object.values(LedgerStatus), required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

ledgerTransactionSchema.index({ userId: 1, createdAt: -1 });

export const LedgerTransactionModel: Model<ILedgerTransaction> = model<ILedgerTransaction>(
  'LedgerTransaction',
  ledgerTransactionSchema,
);
