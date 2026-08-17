export interface CheckoutRequestDto {
  productId: string;
  quantity: number;
}

export interface CheckoutServiceInput extends CheckoutRequestDto {
  userId: string;
}

export interface CheckoutResponseDto {
  reference: string;
  totalPrice: number;
  remainingStock: number;
  walletBalance: number;
}
