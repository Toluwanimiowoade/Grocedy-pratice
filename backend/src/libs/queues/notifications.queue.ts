import { Queue } from 'bullmq';
import { bullmqConnection } from './redis.connection';

export const NOTIFICATIONS_QUEUE_NAME = 'notifications';
export const RECEIPT_EMAIL_JOB_NAME = 'send-receipt';

export interface ReceiptEmailJobData {
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  reference: string;
  balanceAfter: number;
  provider: string;
  fundedAt: string;
}

let queue: Queue<ReceiptEmailJobData> | null = null;

export const getNotificationsQueue = (): Queue<ReceiptEmailJobData> => {
  if (queue) return queue;
  queue = new Queue<ReceiptEmailJobData>(NOTIFICATIONS_QUEUE_NAME, {
    connection: bullmqConnection,
    defaultJobOptions: {
      attempts: 6,
      backoff: { type: 'exponential', delay: 5_000 },
      removeOnComplete: { age: 3_600, count: 1_000 },
      removeOnFail: { age: 7 * 24 * 3_600 },
    },
  });
  return queue;
};

export const closeNotificationsQueue = async (): Promise<void> => {
  if (queue) {
    await queue.close();
    queue = null;
  }
};
