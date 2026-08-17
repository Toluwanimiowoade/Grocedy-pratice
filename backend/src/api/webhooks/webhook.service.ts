import { processedWebhookRepository } from '../../libs/repositories';
import { WebhookProvider } from '../../libs/types/processed-webhook';
import { getPaymentQueue, PAYMENT_JOB_NAME } from '../../libs/queues';
import { koboToNaira } from '../../libs/utils';
import { PaystackWebhookDto, WebhookAckResponse } from './webhook.dto';

export const handlePaystackWebhook = async (
  payload: PaystackWebhookDto,
): Promise<WebhookAckResponse> => {
  const reference = payload.data.reference;

  const existing = await processedWebhookRepository.findByReference(reference);
  if (existing) {
    return { message: 'Event already processed' };
  }

  await getPaymentQueue().add(
    PAYMENT_JOB_NAME,
    {
      reference,
      amount: koboToNaira(payload.data.amount),
      userId: payload.data.metadata!.userId!,
      provider: WebhookProvider.PAYSTACK,
      rawEvent: payload as unknown as Record<string, unknown>,
    },
    { jobId: `${WebhookProvider.PAYSTACK}-${reference}` },
  );

  return { message: 'Event queued' };
};
