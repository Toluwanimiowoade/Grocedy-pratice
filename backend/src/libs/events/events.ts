export const EVENTS = {
  WALLET_FUNDED: 'wallet.funded',
} as const;

export interface WalletFundedEvent {
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  reference: string;
  balanceAfter: number;
  provider: string;
  fundedAt: Date;
}

export interface EventMap {
  [EVENTS.WALLET_FUNDED]: WalletFundedEvent;
}
