import { InternalError } from '../../errors';
import { EmailMessage, EmailProvider } from './email.provider';

interface ResendErrorBody {
  name?: string;
  message?: string;
}

export class ResendEmailProvider implements EmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly baseUrl = 'https://api.resend.com',
  ) {}

  async send(message: EmailMessage): Promise<void> {
    const res = await fetch(`${this.baseUrl}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        attachments: message.attachments?.map((a) => ({
          filename: a.filename,
          content: a.content.toString('base64'),
          content_type: a.contentType,
        })),
      }),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as ResendErrorBody;
      throw new InternalError(
        `Resend send failed (${res.status}): ${body.message ?? res.statusText}`,
      );
    }
  }
}
