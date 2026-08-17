export interface InitiatePaymentRequestDto {
  amount: number;
}

export interface InitiatePaymentResponseDto {
  reference: string;
  authorizationUrl: string | null;
  mocked: boolean;
  provider: string;
}
