import nodemailer from "nodemailer";
import { formatCurrency, formatDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
}

interface OrderConfirmationEmailData {
  to: string;
  customerName: string;
  orderNumber: string;
  orderId: string;
  total: number;
  createdAt: Date;
  items: { title: string; quantity: number; priceAtPurchase: number }[];
}

export async function sendOrderConfirmationEmail(data: OrderConfirmationEmailData): Promise<void> {
  const transporter = getTransporter();

  if (!transporter) {
    console.log(
      `[email] SMTP not configured — skipping order confirmation email for ${data.orderNumber}.`
    );
    return;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const itemsHtml = data.items
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #eee;">${item.title}</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${formatCurrency(
            item.priceAtPurchase * item.quantity
          )}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
      <h1 style="color:#0f7a4f;font-size:22px;">${APP_NAME}</h1>
      <p>Hi ${data.customerName},</p>
      <p>Thank you for your order! Here's a quick summary:</p>
      <p style="margin:4px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin:4px 0 16px;"><strong>Placed on:</strong> ${formatDate(data.createdAt)}</p>

      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr>
            <th style="text-align:left;border-bottom:2px solid #0f7a4f;padding-bottom:8px;">Item</th>
            <th style="text-align:center;border-bottom:2px solid #0f7a4f;padding-bottom:8px;">Qty</th>
            <th style="text-align:right;border-bottom:2px solid #0f7a4f;padding-bottom:8px;">Total</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>

      <p style="text-align:right;font-size:16px;margin-top:16px;">
        <strong>Order Total: ${formatCurrency(data.total)}</strong>
      </p>

      <a
        href="${appUrl}/orders/${data.orderId}"
        style="display:inline-block;margin-top:16px;background:#0f7a4f;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:8px;font-size:14px;"
      >
        Track Your Order
      </a>

      <p style="margin-top:24px;font-size:12px;color:#888;">
        If you have any questions, reply to this email or contact support@localmart.com.
      </p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `${APP_NAME} <no-reply@localmart.com>`,
      to: data.to,
      subject: `Order Confirmed — ${data.orderNumber}`,
      html,
    });
  } catch (error) {
    // Email failures should never block order placement — log and move on.
    console.error("[email] Failed to send order confirmation:", error);
  }
}
