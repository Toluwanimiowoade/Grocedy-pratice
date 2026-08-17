import { EmailMessage, EmailProvider } from './email.provider';

export class LogEmailProvider implements EmailProvider {
  async send(message: EmailMessage): Promise<void> {
    const attachmentSummary =
      message.attachments && message.attachments.length > 0
        ? ` +${message.attachments.length} attachment(s): ${message.attachments
            .map((a) => `${a.filename} (${a.content.length}B)`)
            .join(', ')}`
        : '';
    console.log(
      `[email:log] to=${message.to} subject="${message.subject}"${attachmentSummary}`,
    );
  }
}
