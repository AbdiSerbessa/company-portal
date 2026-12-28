import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const STATUS_TEMPLATES = {
  reviewing: {
    subject: (jobTitle) => `Application Under Review — ${jobTitle}`,
    text: (name, jobTitle, company) =>
      `Hi ${name},\n\nYour application for ${jobTitle} at ${company} is now under review.\n\nBest regards,\n${company} HR`,
  },
  shortlisted: {
    subject: (jobTitle) => `You've Been Shortlisted — ${jobTitle}`,
    text: (name, jobTitle, company) =>
      `Hi ${name},\n\nGood news! You have been shortlisted for ${jobTitle} at ${company}. Our team will follow up with next steps.\n\nBest regards,\n${company} HR`,
  },
  hired: {
    subject: (jobTitle) => `Offer / Hiring Update — ${jobTitle}`,
    text: (name, jobTitle, company) =>
      `Hi ${name},\n\nCongratulations! We are excited to move forward with hiring you for ${jobTitle} at ${company}. Expect a separate message with onboarding details.\n\nBest regards,\n${company} HR`,
  },
  rejected: {
    subject: (jobTitle) => `Application Update — ${jobTitle}`,
    text: (name, jobTitle, company) =>
      `Hi ${name},\n\nThank you for applying for ${jobTitle} at ${company}. After careful review, we will not be moving forward with your application at this time.\n\nBest regards,\n${company} HR`,
  },
};

export async function sendApplicationStatusEmail({ to, applicantName, jobTitle, status }) {
  const template = STATUS_TEMPLATES[status];
  if (!template) return { skipped: true };

  const company = process.env.COMPANY_NAME || 'GrowByte Software Solution PLC';
  const from = process.env.EMAIL_FROM || `${company} <no-reply@example.com>`;
  const safeTitle = jobTitle || 'open position';

  await transporter.sendMail({
    from,
    to,
    subject: template.subject(safeTitle),
    text: template.text(applicantName || 'Applicant', safeTitle, company),
  });

  return { sent: true };function createTransporter() {
  if (!process.env.SMTP_HOST) {
    throw new Error('SMTP_HOST is not configured');
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  });
}
}