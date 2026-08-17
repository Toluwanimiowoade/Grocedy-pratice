import { Schema, model, Model } from 'mongoose';
import { IWallet } from '../types/wallet';

const walletSchema = new Schema<IWallet>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, required: true, default: 0, min: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const WalletModel: Model<IWallet> = model<IWallet>('Wallet', walletSchema);
