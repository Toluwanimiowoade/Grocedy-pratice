import { randomUUID } from 'crypto';
import mongoose from 'mongoose';
import {
  ledgerTransactionRepository,
  productRepository,
  walletRepository,
} from '../../libs/repositories';
import { LedgerStatus, LedgerType } from '../../libs/types/ledger';
import { ConflictError } from '../../libs/errors';
import { toObjectId } from '../../libs/utils';
import { CheckoutResponseDto, CheckoutServiceInput } from './checkout.dto';

export const processCheckout = async ({
  userId,
  productId,
  quantity,
}: CheckoutServiceInput): Promise<CheckoutResponseDto> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const product = await productRepository.decrementStockIfAvailable(
      productId,
      quantity,
      session,
    );
    if (!product) {
      throw new ConflictError('Out of stock');
    }

    const totalPrice = product.price * quantity;

    const wallet = await walletRepository.debitIfSufficient(userId, totalPrice, session);
    if (!wallet) {
      throw new ConflictError('Insufficient wallet balance');
    }

    const reference = `CHK_${randomUUID()}`;

    await ledgerTransactionRepository.create(
      {
        userId: toObjectId(userId),
        amount: totalPrice,
        type: LedgerType.DEBIT,
        reference,
        description: `Checkout of ${quantity} x ${product.title}`,
        status: LedgerStatus.SUCCESS,
      },
      session,
    );

    await session.commitTransaction();

    return {
      reference,
      totalPrice,
      remainingStock: product.stock,
      walletBalance: wallet.balance,
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    await session.endSession();
  }
};
