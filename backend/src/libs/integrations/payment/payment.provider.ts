export interface InitiatePaymentInput {
  userId: string;
  email: string;
  amount: number;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface InitiatePaymentResult {
  reference: string;
  authorizationUrl: string | null;
  mocked: boolean;
}

export interface PaymentProvider {
  readonly name: string;
  initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult>;
}
