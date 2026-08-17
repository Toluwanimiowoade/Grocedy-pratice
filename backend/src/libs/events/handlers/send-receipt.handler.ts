import { getNotificationsQueue, RECEIPT_EMAIL_JOB_NAME } from '../../queues';
import { WalletFundedEvent } from '../events';

export const sendReceiptHandler = async (event: WalletFundedEvent): Promise<void> => {
  await getNotificationsQueue().add(
    RECEIPT_EMAIL_JOB_NAME,
    {
      userId: event.userId,
      userEmail: event.userEmail,
      userName: event.userName,
      amount: event.amount,
      reference: event.reference,
      balanceAfter: event.balanceAfter,
      provider: event.provider,
      fundedAt: event.fundedAt.toISOString(),
    },
    { jobId: `receipt-${event.reference}` },
  );
};
