import { Request, Response } from 'express';
import { validate } from '../../libs/utils';
import { UnauthorizedError } from '../../libs/errors';
import { loginSchema, signupSchema } from './auth.validation';
import { getMe, login, signup } from './auth.service';

export const signupHandler = async (req: Request, res: Response): Promise<void> => {
  const body = validate(signupSchema, req.body);
  const result = await signup(body);
  res.status(201).json({ success: true, data: result });
};

export const loginHandler = async (req: Request, res: Response): Promise<void> => {
  const body = validate(loginSchema, req.body);
  const result = await login(body);
  res.status(200).json({ success: true, data: result });
};

export const meHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) throw new UnauthorizedError();
  const result = await getMe(req.userId);
  res.status(200).json({ success: true, data: result });
};
