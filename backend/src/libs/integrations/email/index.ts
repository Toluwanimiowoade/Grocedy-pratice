import { InternalError } from '../../errors';
import { EmailProvider } from './email.provider';
import { LogEmailProvider } from './log.provider';
import { ResendEmailProvider } from './resend.provider';
import { SmtpEmailProvider } from './smtp.provider';

export * from './email.provider';

let instance: EmailProvider | null = null;

export const emailProvider = (): EmailProvider => {
  if (instance) return instance;
  const driver = (process.env.EMAIL_PROVIDER ?? 'log').toLowerCase();
  const from = process.env.EMAIL_FROM ?? process.env.SMTP_FROM ?? 'no-reply@grocedy.local';

  if (driver === 'smtp') {
    instance = new SmtpEmailProvider({
      host: process.env.SMTP_HOST ?? 'localhost',
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === 'true',
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
      from,
    });
  } else if (driver === 'resend') {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new InternalError('RESEND_API_KEY is not configured');
    }
    instance = new ResendEmailProvider(apiKey, from);
  } else {
    instance = new LogEmailProvider();
  }

  return instance;
};
