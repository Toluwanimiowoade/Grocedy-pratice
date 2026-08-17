import { Request, RequestHandler } from 'express';
import { getRedis } from '../../config/database';
import { TooManyRequestsError } from '../errors';

export interface RateLimiterOptions {
  max?: number;
  windowSeconds?: number;
  keyPrefix?: string;
  identify?: (req: Request) => string;
}

const defaultIdentify = (req: Request): string => {
  const userId = (req as Request & { userId?: string }).userId;
  return userId ?? req.ip ?? req.socket.remoteAddress ?? 'unknown';
};

export const rateLimiter = (options: RateLimiterOptions = {}): RequestHandler => {
  const max = options.max ?? 10;
  const windowSeconds = options.windowSeconds ?? 60;
  const keyPrefix = options.keyPrefix ?? 'rate_limit';
  const identify = options.identify ?? defaultIdentify;

  return async (req, res, next) => {
    try {
      const key = `${keyPrefix}:${identify(req)}`;
      const redis = getRedis();

      const results = await redis
        .multi()
        .incr(key)
        .expire(key, windowSeconds, 'NX')
        .pttl(key)
        .exec();

      if (!results) {
        return next();
      }

      const count = Number(results[0]?.[1] ?? 0);
      const pttlMs = Number(results[2]?.[1] ?? -1);
      const retryAfterSec = pttlMs > 0 ? Math.ceil(pttlMs / 1000) : windowSeconds;

      res.setHeader('X-RateLimit-Limit', String(max));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - count)));

      if (count > max) {
        return next(
          new TooManyRequestsError('Too many requests, please try again later', retryAfterSec),
        );
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};
