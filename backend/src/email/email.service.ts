import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface BookingEmailData {
  guestName: string;
  guestEmail: string;
  bookingNumber: string;
  propertyName: string;
  roomTypeName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: string;
  currency: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    this.from = this.config.get<string>('RESEND_FROM') ?? 'noreply@stayhub.vn';

    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.resend = null;
      this.logger.warn(
        'RESEND_API_KEY not configured — emails will be logged to console only',
      );
    }
  }

  async sendBookingConfirmation(data: BookingEmailData): Promise<void> {
    const subject = `Booking Confirmed — ${data.bookingNumber}`;
    const html = this.bookingConfirmationTemplate(data);

    await this.send(data.guestEmail, subject, html);
  }

  async sendBookingCancellation(data: BookingEmailData): Promise<void> {
    const subject = `Booking Cancelled — ${data.bookingNumber}`;
    const html = this.bookingCancellationTemplate(data);

    await this.send(data.guestEmail, subject, html);
  }

  async sendCheckInReminder(data: BookingEmailData): Promise<void> {
    const subject = `Check-in Tomorrow — ${data.propertyName}`;
    const html = this.checkInReminderTemplate(data);

    await this.send(data.guestEmail, subject, html);
  }

  async sendReviewInvite(
    data: Pick<BookingEmailData, 'guestName' | 'guestEmail' | 'bookingNumber' | 'propertyName'>,
    reviewUrl: string,
  ): Promise<void> {
    const subject = `How was your stay at ${data.propertyName}?`;
    const html = this.reviewInviteTemplate(data, reviewUrl);

    await this.send(data.guestEmail, subject, html);
  }

  // ── Private helpers ─────────────────────────────────────────

  private async send(to: string, subject: string, html: string): Promise<void> {
    if (!this.resend) {
      this.logger.log(`[EMAIL PREVIEW] To: ${to} | Subject: ${subject}`);
      this.logger.debug(html);
      return;
    }

    try {
      const result = await this.resend.emails.send({
        from: this.from,
        to,
        subject,
        html,
      });
      this.logger.log(`Email sent to ${to}: ${subject} (id: ${result.data?.id})`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${subject}`, error);
    }
  }

  // ── Templates ───────────────────────────────────────────────

  private baseLayout(title: string, body: string): string {
    return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${title}</title>
<style>
  body { margin:0; padding:0; font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif; background:#f4f5f7; color:#1a1a2e; }
  .container { max-width:600px; margin:0 auto; background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 2px 12px rgba(0,0,0,0.08); }
  .header { background:linear-gradient(135deg,#4f46e5,#7c3aed); padding:32px 24px; text-align:center; }
  .header h1 { color:#fff; font-size:24px; margin:0; }
  .header p { color:rgba(255,255,255,0.8); font-size:14px; margin:8px 0 0; }
  .body { padding:32px 24px; }
  .info-row { display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid #e5e7eb; }
  .info-label { color:#6b7280; font-size:14px; }
  .info-value { color:#1a1a2e; font-size:14px; font-weight:600; }
  .highlight-box { background:#f0f0ff; border-left:4px solid #4f46e5; padding:16px; border-radius:0 8px 8px 0; margin:24px 0; }
  .btn { display:inline-block; background:linear-gradient(135deg,#4f46e5,#7c3aed); color:#fff!important; padding:14px 28px; border-radius:8px; text-decoration:none; font-weight:600; font-size:16px; }
  .footer { background:#f9fafb; padding:24px; text-align:center; color:#9ca3af; font-size:12px; }
</style>
</head>
<body>
<div class="container">
${body}
<div class="footer">
  <p>StayHub — Find Your Perfect Stay</p>
  <p>This is an automated email. Please do not reply.</p>
</div>
</div>
</body>
</html>`;
  }

  private bookingConfirmationTemplate(data: BookingEmailData): string {
    return this.baseLayout(
      'Booking Confirmed',
      `<div class="header">
  <h1>Booking Confirmed!</h1>
  <p>Your reservation has been confirmed</p>
</div>
<div class="body">
  <p>Hi <strong>${data.guestName}</strong>,</p>
  <p>Great news! Your booking has been confirmed. Here are the details:</p>

  <div class="highlight-box">
    <strong>Booking Number:</strong> ${data.bookingNumber}
  </div>

  <div class="info-row"><span class="info-label">Property</span><span class="info-value">${data.propertyName}</span></div>
  <div class="info-row"><span class="info-label">Room Type</span><span class="info-value">${data.roomTypeName}</span></div>
  <div class="info-row"><span class="info-label">Check-in</span><span class="info-value">${data.checkIn}</span></div>
  <div class="info-row"><span class="info-label">Check-out</span><span class="info-value">${data.checkOut}</span></div>
  <div class="info-row"><span class="info-label">Duration</span><span class="info-value">${data.nights} night${data.nights > 1 ? 's' : ''}</span></div>
  <div class="info-row" style="border-bottom:none;"><span class="info-label">Total</span><span class="info-value" style="color:#4f46e5;font-size:18px;">${data.totalAmount} ${data.currency}</span></div>

  <p style="margin-top:24px;text-align:center;">
    <a href="https://stayhub.vn/account/bookings" class="btn">View My Bookings</a>
  </p>
</div>`,
    );
  }

  private bookingCancellationTemplate(data: BookingEmailData): string {
    return this.baseLayout(
      'Booking Cancelled',
      `<div class="header" style="background:linear-gradient(135deg,#dc2626,#ef4444);">
  <h1>Booking Cancelled</h1>
  <p>Your reservation has been cancelled</p>
</div>
<div class="body">
  <p>Hi <strong>${data.guestName}</strong>,</p>
  <p>Your booking <strong>${data.bookingNumber}</strong> at <strong>${data.propertyName}</strong> has been cancelled.</p>

  <div class="info-row"><span class="info-label">Check-in</span><span class="info-value">${data.checkIn}</span></div>
  <div class="info-row"><span class="info-label">Check-out</span><span class="info-value">${data.checkOut}</span></div>
  <div class="info-row" style="border-bottom:none;"><span class="info-label">Amount</span><span class="info-value">${data.totalAmount} ${data.currency}</span></div>

  <p style="margin-top:24px;">If you did not request this cancellation, please contact our support team.</p>
  <p style="text-align:center;">
    <a href="https://stayhub.vn/search" class="btn" style="background:linear-gradient(135deg,#4f46e5,#7c3aed);">Search New Stays</a>
  </p>
</div>`,
    );
  }

  private checkInReminderTemplate(data: BookingEmailData): string {
    return this.baseLayout(
      'Check-in Reminder',
      `<div class="header">
  <h1>Check-in Tomorrow!</h1>
  <p>Get ready for your stay</p>
</div>
<div class="body">
  <p>Hi <strong>${data.guestName}</strong>,</p>
  <p>This is a friendly reminder that your check-in at <strong>${data.propertyName}</strong> is tomorrow.</p>

  <div class="highlight-box">
    <strong>Booking:</strong> ${data.bookingNumber}<br/>
    <strong>Room:</strong> ${data.roomTypeName}<br/>
    <strong>Check-in:</strong> ${data.checkIn}
  </div>

  <p>We hope you have a wonderful stay!</p>
  <p style="text-align:center;">
    <a href="https://stayhub.vn/account/bookings" class="btn">View Booking Details</a>
  </p>
</div>`,
    );
  }

  private reviewInviteTemplate(
    data: Pick<BookingEmailData, 'guestName' | 'guestEmail' | 'bookingNumber' | 'propertyName'>,
    reviewUrl: string,
  ): string {
    return this.baseLayout(
      'Share Your Experience',
      `<div class="header" style="background:linear-gradient(135deg,#059669,#10b981);">
  <h1>How Was Your Stay?</h1>
  <p>We'd love to hear your feedback</p>
</div>
<div class="body">
  <p>Hi <strong>${data.guestName}</strong>,</p>
  <p>Thank you for staying at <strong>${data.propertyName}</strong>! We hope you had a great experience.</p>
  <p>Your review helps other travelers make informed decisions and helps our hosts improve their services.</p>

  <p style="text-align:center;margin:32px 0;">
    <a href="${reviewUrl}" class="btn" style="background:linear-gradient(135deg,#059669,#10b981);">Write a Review</a>
  </p>
</div>`,
    );
  }
}
