import { ClientSession, HydratedDocument, Types } from 'mongoose';
import { BaseRepository } from './base.repository';
import { WalletModel } from '../models/Wallet';
import { IWallet } from '../types/wallet';

type UserId = string | Types.ObjectId;

class WalletRepository extends BaseRepository<IWallet> {
  findByUserId(
    userId: UserId,
    session?: ClientSession,
  ): Promise<HydratedDocument<IWallet> | null> {
    return this.model.findOne({ userId }).session(session ?? null).exec();
  }

  debitIfSufficient(
    userId: UserId,
    amount: number,
    session?: ClientSession,
  ): Promise<HydratedDocument<IWallet> | null> {
    return this.model
      .findOneAndUpdate(
        { userId, balance: { $gte: amount } },
        { $inc: { balance: -amount } },
        { new: true, session },
      )
      .exec();
  }

  credit(
    userId: UserId,
    amount: number,
    session?: ClientSession,
  ): Promise<HydratedDocument<IWallet>> {
    return this.model
      .findOneAndUpdate(
        { userId },
        { $inc: { balance: amount } },
        { new: true, upsert: true, session },
      )
      .exec() as Promise<HydratedDocument<IWallet>>;
  }
}

export const walletRepository = new WalletRepository(WalletModel);
