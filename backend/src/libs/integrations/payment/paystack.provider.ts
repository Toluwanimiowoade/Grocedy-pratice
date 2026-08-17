import { InternalError } from '../../errors';
import { nairaToKobo } from '../../utils/currency';
import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
} from './payment.provider';

interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    reference: string;
  };
}

export class PaystackPaymentProvider implements PaymentProvider {
  readonly name = 'paystack';

  constructor(
    private readonly secretKey: string,
    private readonly baseUrl = 'https://api.paystack.co',
  ) {}

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    const res = await fetch(`${this.baseUrl}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: input.email,
        amount: nairaToKobo(input.amount),
        callback_url: input.callbackUrl,
        metadata: { ...input.metadata, userId: input.userId },
      }),
    });

    const body = (await res.json()) as PaystackInitializeResponse;
    if (!res.ok || !body.status || !body.data) {
      throw new InternalError(`Paystack initialize failed: ${body.message || res.statusText}`);
    }

    return {
      reference: body.data.reference,
      authorizationUrl: body.data.authorization_url,
      mocked: false,
    };
  }
}
