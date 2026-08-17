import Joi from 'joi';
import { LoginRequestDto, SignupRequestDto } from './auth.dto';

export const signupSchema = Joi.object<SignupRequestDto>({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

export const loginSchema = Joi.object<LoginRequestDto>({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});
