export interface PaystackWebhookDto {
  event: string;
  data: {
    reference: string;
    amount: number;
    status?: string;
    metadata?: {
      userId?: string;
    };
    [key: string]: unknown;
  };
}

export interface WebhookAckResponse {
  message: string;
}
