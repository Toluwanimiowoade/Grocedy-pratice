import { randomUUID } from 'crypto';
import { getPaymentQueue, PAYMENT_JOB_NAME } from '../../queues';
import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
} from './payment.provider';

export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    const reference = `MOCK_${randomUUID()}`;

    // Simulate the user completing payment: the webhook would normally fire.
    // We enqueue the job directly so downstream credit + email flows still run.
    setTimeout(() => {
      void getPaymentQueue().add(
        PAYMENT_JOB_NAME,
        {
          reference,
          amount: input.amount,
          userId: input.userId,
          provider: this.name,
          rawEvent: { source: 'mock', ...input.metadata },
        },
        { jobId: `${this.name}-${reference}` },
      );
    }, 500);

    return {
      reference,
      authorizationUrl: null,
      mocked: true,
    };
  }
}
