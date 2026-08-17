import { RequestHandler } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { InternalError, UnauthorizedError } from '../errors';

const HEADER = 'x-paystack-signature';

export const verifyPaystackSignature: RequestHandler = (req, _res, next) => {
  const activeProvider = (process.env.PAYMENT_PROVIDER ?? 'mock').toLowerCase();
  if (activeProvider !== 'paystack') {
    return next();
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return next(new InternalError('PAYSTACK_SECRET_KEY is not configured'));
  }

  const signature = req.header(HEADER);
  if (!signature) {
    return next(new UnauthorizedError('Missing Paystack signature'));
  }

  if (!req.rawBody) {
    return next(new InternalError('Raw request body not captured'));
  }

  const expected = createHmac('sha512', secret).update(req.rawBody).digest('hex');

  const provided = Buffer.from(signature, 'hex');
  const computed = Buffer.from(expected, 'hex');

  if (provided.length !== computed.length || !timingSafeEqual(provided, computed)) {
    return next(new UnauthorizedError('Invalid Paystack signature'));
  }

  next();
};
