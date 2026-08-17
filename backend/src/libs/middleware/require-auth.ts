import { RequestHandler } from 'express';
import jwt, { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { InternalError, UnauthorizedError } from '../errors';

interface AuthTokenPayload {
  userId: string;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new InternalError('JWT_SECRET is not configured'));
  }

  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or malformed Authorization header'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(new UnauthorizedError('Missing bearer token'));
  }

  try {
    const payload = jwt.verify(token, secret) as AuthTokenPayload;
    if (typeof payload.userId !== 'string' || payload.userId.length === 0) {
      return next(new UnauthorizedError('Token payload missing userId'));
    }
    req.userId = payload.userId;
    next();
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      return next(new UnauthorizedError('Token expired'));
    }
    if (err instanceof JsonWebTokenError) {
      return next(new UnauthorizedError('Invalid token'));
    }
    next(err);
  }
};
