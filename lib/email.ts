import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM ?? "onboarding@resend.dev";

export interface SendOrderNotificationParams {
  toEmail: string;
  machineryTitle: string;
  farmerName: string;
  orderId: string;
}

/**
 * Sends a one-off email to the retailer when a farmer places an order.
 * Uses Resend when RESEND_API_KEY is set; otherwise no-op.
 * Do not await in the caller so the HTTP response is not blocked.
 */
export function sendOrderNotificationToRetailer(params: SendOrderNotificationParams): void {
  if (!resendApiKey || !params.toEmail) {
    return;
  }
  const resend = new Resend(resendApiKey);
  const subject = `New order: ${params.machineryTitle}`;
  const html = `
    <p>A new order has been placed.</p>
    <ul>
      <li><strong>Machinery:</strong> ${escapeHtml(params.machineryTitle)}</li>
      <li><strong>From:</strong> ${escapeHtml(params.farmerName)}</li>
      <li><strong>Order ID:</strong> ${escapeHtml(params.orderId)}</li>
    </ul>
    <p>Log in to your retailer dashboard to view and manage the order.</p>
  `;
  resend.emails
    .send({
      from: emailFrom,
      to: params.toEmail,
      subject,
      html,
    })
    .catch((err) => {
      console.error("Order notification email failed:", err);
    });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
