import { Queue } from 'bullmq';
import { bullmqConnection } from './redis.connection';

export const PAYMENT_QUEUE_NAME = 'payment-processing';
export const PAYMENT_JOB_NAME = 'process-payment';

export interface PaymentJobData {
  reference: string;
  amount: number;
  userId: string;
  provider: string;
  rawEvent: Record<string, unknown>;
}

let queue: Queue<PaymentJobData> | null = null;

export const getPaymentQueue = (): Queue<PaymentJobData> => {
  if (queue) return queue;
  queue = new Queue<PaymentJobData>(PAYMENT_QUEUE_NAME, {
    connection: bullmqConnection,
    defaultJobOptions: {
      attempts: 5,
      backoff: { type: 'exponential', delay: 2_000 },
      removeOnComplete: { age: 3_600, count: 1_000 },
      removeOnFail: { age: 24 * 3_600 },
    },
  });
  return queue;
};

export const closePaymentQueue = async (): Promise<void> => {
  if (queue) {
    await queue.close();
    queue = null;
  }
};
