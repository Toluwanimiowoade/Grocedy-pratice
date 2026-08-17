export enum WebhookProvider {
  PAYSTACK = 'paystack',
}

export enum WebhookStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export interface IProcessedWebhook {
  provider: WebhookProvider;
  transactionReference: string;
  status: WebhookStatus;
  createdAt: Date;
}
