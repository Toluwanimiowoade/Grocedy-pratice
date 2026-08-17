import { ObjectSchema } from 'joi';
import { ValidationError } from '../errors';

export const validate = <T>(schema: ObjectSchema<T>, payload: unknown): T => {
  const { value, error } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const message = error.details.map((d) => d.message).join('; ');
    throw new ValidationError(message);
  }

  return value;
};
