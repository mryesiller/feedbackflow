/**
 * Email service using Resend.
 * Handles transactional emails: welcome, password reset, magic link, etc.
 */

import { Resend } from 'resend'
import { errorService } from './error'

let resend: Resend | null = null

function getResend(): Resend {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured')
    }
    resend = new Resend(apiKey)
  }
  return resend
}

export type EmailTemplate = 'welcome' | 'reset-password' | 'magic-link' | 'verify-email' | 'notification'

export interface SendEmailParams {
  to: string
  subject: string
  template: EmailTemplate
  data: Record<string, string>
}

export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

class EmailService {
  private fromAddress: string

  constructor() {
    this.fromAddress = process.env.EMAIL_FROM || 'onboarding@resend.dev'
  }

  async send(params: SendEmailParams): Promise<EmailResult> {
    try {
      const html = this.renderTemplate(params.template, params.data)

      const { data, error } = await getResend().emails.send({
        from: this.fromAddress,
        to: params.to,
        subject: params.subject,
        html,
      })

      if (error) {
        errorService.captureMessage(`Email send failed: ${error.message}`, 'error', {
          metadata: { to: params.to, template: params.template },
        })
        return { success: false, error: error.message }
      }

      return { success: true, messageId: data?.id }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown email error'
      errorService.captureException(err instanceof Error ? err : new Error(message), {
        action: 'sendEmail',
        metadata: { to: params.to, template: params.template },
      })
      return { success: false, error: message }
    }
  }

  async sendWelcome(email: string, name?: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: `Welcome to SaaS Template${name ? `, ${name}` : ''}!`,
      template: 'welcome',
      data: { name: name || 'there', email },
    })
  }

  async sendPasswordReset(email: string, resetUrl: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: 'Reset your password',
      template: 'reset-password',
      data: { email, resetUrl },
    })
  }

  async sendMagicLink(email: string, magicUrl: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: 'Your magic sign-in link',
      template: 'magic-link',
      data: { email, magicUrl },
    })
  }

  async sendVerification(email: string, verifyUrl: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: 'Verify your email address',
      template: 'verify-email',
      data: { email, verifyUrl },
    })
  }

  private renderTemplate(template: EmailTemplate, data: Record<string, string>): string {
    const appName = process.env.NEXT_PUBLIC_APP_NAME || 'SaaS Template'
    const appUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    const baseStyle = `
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
             background: #171717; color: #fafafa; margin: 0; padding: 0; }
      .container { max-width: 480px; margin: 40px auto; padding: 32px; 
                   background: #262626; border-radius: 12px; border: 1px solid #404040; }
      .logo { font-size: 24px; font-weight: bold; color: #fafafa; margin-bottom: 24px; }
      h1 { font-size: 20px; margin-bottom: 16px; color: #fafafa; }
      p { font-size: 14px; color: #a3a3a3; line-height: 1.6; margin-bottom: 16px; }
      .button { display: inline-block; padding: 12px 24px; background: #fafafa; 
                color: #171717; text-decoration: none; border-radius: 8px; font-weight: 600; }
      .footer { margin-top: 32px; font-size: 12px; color: #737373; }
    `.replace(/\s+/g, ' ').trim()

    const templates: Record<EmailTemplate, string> = {
      welcome: `
        <h1>Welcome to ${appName}, ${data.name}!</h1>
        <p>We're excited to have you on board. Start exploring your dashboard and set up your profile.</p>
        <a href="${appUrl}" class="button">Go to Dashboard</a>
      `,
      'reset-password': `
        <h1>Reset your password</h1>
        <p>Click the button below to reset your password. This link expires in 1 hour.</p>
        <a href="${data.resetUrl}" class="button">Reset Password</a>
        <p style="font-size:12px;color:#737373;">If you didn't request this, please ignore this email.</p>
      `,
      'magic-link': `
        <h1>Your sign-in link</h1>
        <p>Click below to sign in to ${appName}. This link expires in 10 minutes.</p>
        <a href="${data.magicUrl}" class="button">Sign In</a>
      `,
      'verify-email': `
        <h1>Verify your email</h1>
        <p>Click the button below to verify your email address.</p>
        <a href="${data.verifyUrl}" class="button">Verify Email</a>
      `,
      notification: `
        <h1>${data.title || 'Notification'}</h1>
        <p>${data.message || ''}</p>
      `,
    }

    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="${baseStyle}">
        <div class="container">
          <div class="logo">${appName}</div>
          ${templates[template]}
          <div class="footer">© ${new Date().getFullYear()} ${appName}. All rights reserved.</div>
        </div>
      </body>
      </html>
    `
  }
}

export const emailService = new EmailService()