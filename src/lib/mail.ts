import nodemailer from "nodemailer";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST || process.env.SMTP_URL);
}

function fromAddress() {
  return (
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM ||
    "Lineup Banter <noreply@localhost>"
  );
}

function createTransport() {
  if (process.env.SMTP_URL) {
    return nodemailer.createTransport(process.env.SMTP_URL);
  }

  const host = process.env.SMTP_HOST;
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  });
}

/**
 * Send mail when SMTP is configured. In local/dev without SMTP, log the body
 * so reset links still work during development.
 */
export async function sendMail(message: MailMessage): Promise<{
  delivered: boolean;
  /** True when we only printed the message for local testing. */
  logged: boolean;
}> {
  const transport = createTransport();

  if (!transport) {
    console.warn(
      "[mail] SMTP is not configured. Message not sent.\n",
      `To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}`
    );
    return { delivered: false, logged: true };
  }

  await transport.sendMail({
    from: fromAddress(),
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });

  return { delivered: true, logged: false };
}

export function isSmtpConfigured() {
  return smtpConfigured();
}
