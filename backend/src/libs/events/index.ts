import { eventBus } from './event-bus';
import { EVENTS } from './events';
import { sendReceiptHandler } from './handlers/send-receipt.handler';

export * from './events';
export * from './event-bus';

export const registerEventHandlers = (): void => {
  eventBus.on(EVENTS.WALLET_FUNDED, sendReceiptHandler);
};
