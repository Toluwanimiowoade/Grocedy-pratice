import { InternalError } from '../../errors';
import { MockPaymentProvider } from './mock.provider';
import { PaymentProvider } from './payment.provider';
import { PaystackPaymentProvider } from './paystack.provider';

export * from './payment.provider';

let instance: PaymentProvider | null = null;

export const paymentProvider = (): PaymentProvider => {
  if (instance) return instance;
  const driver = (process.env.PAYMENT_PROVIDER ?? 'mock').toLowerCase();

  if (driver === 'paystack') {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      throw new InternalError('PAYSTACK_SECRET_KEY is not configured');
    }
    instance = new PaystackPaymentProvider(secret);
  } else {
    instance = new MockPaymentProvider();
  }

  return instance;
};
