import { Resend } from "resend";
import { formatMoney } from "./currency";

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalMinor: number;
  itemCount: number;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Shopora <noreply@shopora.com>";
  const formattedTotal = formatMoney(params.totalMinor);

  if (!apiKey) {
    console.info(
      `[Shopora Mock Email] To: ${params.to} | Subject: Order Confirmed (${params.orderNumber}) | Hi ${params.customerName}, your order of ${params.itemCount} item(s) totaling ${formattedTotal} is confirmed!`
    );
    return { sent: true, mock: true };
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to: params.to,
      subject: `Shopora Order Confirmed — ${params.orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: auto;">
          <h2>Thank you for your order, ${params.customerName}!</h2>
          <p>Order <strong>${params.orderNumber}</strong> has been confirmed.</p>
          <p>Items: ${params.itemCount}<br/>Total Paid: <strong>${formattedTotal}</strong></p>
          <p>You can view your order status and printable invoice anytime in your Shopora account.</p>
        </div>
      `,
    });
    return { sent: true, mock: false };
  } catch (err) {
    console.error("[Email Error]", err);
    return { sent: false, mock: false };
  }
}

