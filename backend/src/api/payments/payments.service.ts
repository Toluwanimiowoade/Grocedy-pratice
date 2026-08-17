import { userRepository } from '../../libs/repositories';
import { NotFoundError } from '../../libs/errors';
import { paymentProvider } from '../../libs/integrations/payment';
import { InitiatePaymentRequestDto, InitiatePaymentResponseDto } from './payments.dto';

export const initiatePayment = async (
  userId: string,
  input: InitiatePaymentRequestDto,
): Promise<InitiatePaymentResponseDto> => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  const provider = paymentProvider();
  const callbackUrl = process.env.PAYMENT_CALLBACK_URL;

  const result = await provider.initiate({
    userId,
    email: user.email,
    amount: input.amount,
    callbackUrl,
    metadata: { userId },
  });

  return {
    reference: result.reference,
    authorizationUrl: result.authorizationUrl,
    mocked: result.mocked,
    provider: provider.name,
  };
};
