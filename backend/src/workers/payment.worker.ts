import 'dotenv/config';
import mongoose from 'mongoose';
import { Job, Worker } from 'bullmq';
import { connectMongo, disconnectAll } from '../config/database';
import {
  bullmqConnection,
  closeNotificationsQueue,
  NOTIFICATIONS_QUEUE_NAME,
  PAYMENT_QUEUE_NAME,
  PaymentJobData,
  ReceiptEmailJobData,
} from '../libs/queues';
import {
  ledgerTransactionRepository,
  processedWebhookRepository,
  userRepository,
  walletRepository,
} from '../libs/repositories';
import { LedgerStatus, LedgerType } from '../libs/types/ledger';
import { WebhookProvider, WebhookStatus } from '../libs/types/processed-webhook';
import { toObjectId } from '../libs/utils';
import { EVENTS, eventBus, registerEventHandlers } from '../libs/events';
import { NotFoundError } from '../libs/errors';
import { emailProvider } from '../libs/integrations/email';
import { pdfGenerator } from '../libs/integrations/pdf';

const money = (currency: string, amount: number): string =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(amount);

const processPaymentJob = async (job: Job<PaymentJobData>): Promise<void> => {
  const { reference, amount, userId, provider } = job.data;

  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError(`User ${userId} not found`);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  let newBalance = 0;
  try {
    const wallet = await walletRepository.credit(toObjectId(userId), amount, session);
    newBalance = wallet.balance;

    await ledgerTransactionRepository.create(
      {
        userId: toObjectId(userId),
        amount,
        type: LedgerType.CREDIT,
        reference,
        description: `${provider} credit: ${reference}`,
        status: LedgerStatus.SUCCESS,
      },
      session,
    );

    await processedWebhookRepository.create(
      {
        provider: provider as WebhookProvider,
        transactionReference: reference,
        status: WebhookStatus.SUCCESS,
        createdAt: new Date(),
      },
      session,
    );

    await session.commitTransaction();
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    await session.endSession();
  }

  console.log(
    `[payment.worker] credited user=${userId} amount=${amount} balance=${newBalance} ref=${reference}`,
  );

  await eventBus.emit(EVENTS.WALLET_FUNDED, {
    userId,
    userEmail: user.email,
    userName: user.name,
    amount,
    reference,
    balanceAfter: newBalance,
    provider,
    fundedAt: new Date(),
  });
};

const processReceiptEmailJob = async (job: Job<ReceiptEmailJobData>): Promise<void> => {
  const { userEmail, userName, amount, reference, balanceAfter, provider, fundedAt } =
    job.data;
  const currency = process.env.CURRENCY ?? 'NGN';

  const pdf = await pdfGenerator().generateReceipt({
    reference,
    amount,
    balanceAfter,
    currency,
    customerName: userName,
    customerEmail: userEmail,
    provider,
    paidAt: new Date(fundedAt),
  });

  await emailProvider().send({
    to: userEmail,
    subject: `Your Grocedy receipt — ${reference}`,
    html: `
      <p>Hi ${userName},</p>
      <p>We received your payment of <strong>${money(currency, amount)}</strong>.</p>
      <p>Your wallet balance is now <strong>${money(currency, balanceAfter)}</strong>.</p>
      <p>Reference: <code>${reference}</code></p>
      <p>A PDF copy of your receipt is attached.</p>
      <p>— The Grocedy team</p>
    `,
    text: `Payment received: ${money(currency, amount)}. New balance: ${money(currency, balanceAfter)}. Reference: ${reference}`,
    attachments: [
      {
        filename: `grocedy-receipt-${reference}.pdf`,
        content: pdf,
        contentType: 'application/pdf',
      },
    ],
  });

  console.log(`[notifications.worker] emailed receipt to=${userEmail} ref=${reference}`);
};

const start = async (): Promise<void> => {
  await connectMongo();
  registerEventHandlers();

  const paymentWorker = new Worker<PaymentJobData>(PAYMENT_QUEUE_NAME, processPaymentJob, {
    connection: bullmqConnection,
    concurrency: Number(process.env.PAYMENT_WORKER_CONCURRENCY ?? 4),
  });

  const notificationsWorker = new Worker<ReceiptEmailJobData>(
    NOTIFICATIONS_QUEUE_NAME,
    processReceiptEmailJob,
    {
      connection: bullmqConnection,
      concurrency: Number(process.env.NOTIFICATIONS_WORKER_CONCURRENCY ?? 4),
    },
  );

  paymentWorker.on('completed', (job) =>
    console.log(`[payment.worker] completed job ${job.id}`),
  );
  paymentWorker.on('failed', (job, err) =>
    console.error(`[payment.worker] failed job ${job?.id} attempt=${job?.attemptsMade}:`, err.message),
  );

  notificationsWorker.on('completed', (job) =>
    console.log(`[notifications.worker] completed job ${job.id}`),
  );
  notificationsWorker.on('failed', (job, err) =>
    console.error(
      `[notifications.worker] failed job ${job?.id} attempt=${job?.attemptsMade}:`,
      err.message,
    ),
  );

  console.log(
    `[worker] listening on "${PAYMENT_QUEUE_NAME}" + "${NOTIFICATIONS_QUEUE_NAME}"`,
  );

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[worker] ${signal} received, closing`);
    await Promise.all([paymentWorker.close(), notificationsWorker.close()]);
    await closeNotificationsQueue();
    await disconnectAll();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
};

start().catch((err) => {
  console.error('[worker] failed to start:', err);
  process.exit(1);
});
