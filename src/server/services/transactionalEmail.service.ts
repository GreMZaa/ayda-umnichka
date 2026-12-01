import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { RECOVERY_EMAIL_HTML } from '../email/recoveryEmailTemplate';
import { SIGNUP_EMAIL_HTML } from '../email/signupEmailTemplate';
import { EMAIL_LOGO_URL } from '../email/emailBrand';

const LOGO_CID = 'aida-logo@aidaumnichka';

function getLogoAttachmentAndSrc(): {
  logoSrc: string;
  attachments: Array<{ filename: string; path: string; cid: string }>;
} {
  const localLogoPath = path.join(process.cwd(), 'public', 'images', 'logo-official.jpg');
  if (fs.existsSync(localLogoPath)) {
    return {
      logoSrc: `cid:${LOGO_CID}`,
      attachments: [
        {
          filename: 'logo-official.jpg',
          path: localLogoPath,
          cid: LOGO_CID,
        },
      ],
    };
  }
  return { logoSrc: EMAIL_LOGO_URL, attachments: [] };
}

function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_USER && env.SMTP_PASS);
}

function getTransport() {
  if (!isSmtpConfigured()) {
    throw new Error('SMTP не настроен на сервере (SMTP_USER / SMTP_PASS)');
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    requireTLS: env.SMTP_PORT === 587,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export async function sendPasswordRecoveryEmail(params: {
  to: string;
  actionLink: string;
}): Promise<void> {
  const { logoSrc, attachments } = getLogoAttachmentAndSrc();
  const html = RECOVERY_EMAIL_HTML.replaceAll('__EMAIL_LOGO_URL__', logoSrc)
    .replaceAll('{{ .ConfirmationURL }}', params.actionLink)
    .replaceAll('{{ .Email }}', params.to);

  const transport = getTransport();
  await transport.sendMail({
    from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM}>`,
    to: params.to,
    subject: 'Восстановление пароля — АйДаУмничка',
    html,
    attachments,
  });
}

export async function sendSignupConfirmationEmail(params: {
  to: string;
  actionLink: string;
  otpCode?: string;
}): Promise<void> {
  const { logoSrc, attachments } = getLogoAttachmentAndSrc();
  const html = SIGNUP_EMAIL_HTML.replaceAll('__EMAIL_LOGO_URL__', logoSrc)
    .replaceAll('{{ .ConfirmationURL }}', params.actionLink)
    .replaceAll('{{ .Token }}', params.otpCode || '------')
    .replaceAll('{{ .Email }}', params.to);

  const transport = getTransport();
  await transport.sendMail({
    from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM}>`,
    to: params.to,
    subject: params.otpCode
      ? `Код подтверждения: ${params.otpCode} — АйДаУмничка`
      : 'Подтверждение регистрации — АйДаУмничка',
    html,
    attachments,
  });
}

export function isTransactionalEmailConfigured(): boolean {
  return isSmtpConfigured();
}
