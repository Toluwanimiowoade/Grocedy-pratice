import jwt, { SignOptions } from 'jsonwebtoken';
import { InternalError } from '../errors';

export interface AuthTokenPayload {
  userId: string;
}

export const signAuthToken = (
  payload: AuthTokenPayload,
  options: SignOptions = {},
): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new InternalError('JWT_SECRET is not configured');
  }
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? '7d') as SignOptions['expiresIn'];
  return jwt.sign(payload, secret, { expiresIn, ...options });
};
