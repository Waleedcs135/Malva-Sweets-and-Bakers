import { formatPKR, parsePrice } from './formatters';

export const DEFAULT_DELIVERY_FEE = 150;

/**
 * Build a WhatsApp-formatted order receipt message string.
 */
export function buildWhatsAppReceiptText({
  orderId,
  items,
  customer,
  subtotal,
  deliveryFee = DEFAULT_DELIVERY_FEE,
  total,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const computedSubtotal =
    typeof subtotal === 'number'
      ? subtotal
      : safeItems.reduce((sum, item) => {
          const unitPrice = item.numericPrice ?? parsePrice(item.price);
          return sum + unitPrice * (item.quantity || 1);
        }, 0);
  const computedTotal = typeof total === 'number' ? total : computedSubtotal + deliveryFee;

  const itemLines = safeItems.map((item, idx) => {
    const unitPrice = item.numericPrice ?? parsePrice(item.price);
    const qty = item.quantity || 1;
    const lineTotal = unitPrice * qty;
    return `${idx + 1}. ${item.name} × ${qty} — ${formatPKR(lineTotal)}`;
  });

  const lines = [
    '*Malva Sweets & Bakers — Order Receipt*',
    `*Order ID:* #MSB-${orderId}`,
    '',
    '*Customer Details:*',
    `Name: ${customer?.name || ''}`,
    `Phone: ${customer?.phone || ''}`,
    `Address: ${customer?.address || ''}`,
  ];

  if (customer?.notes?.trim()) {
    lines.push(`Notes: ${customer.notes.trim()}`);
  }

  lines.push(
    '',
    '*Order Items:*',
    ...itemLines,
    '',
    `Subtotal: ${formatPKR(computedSubtotal)}`,
    `Delivery Fee: ${formatPKR(deliveryFee)}`,
    `*Grand Total: ${formatPKR(computedTotal)}*`,
    '',
    'Thank you for ordering from Malva Sweets & Bakers!'
  );

  return lines.join('\n');
}

/**
 * Build a `https://wa.me/...` click-to-chat URL containing the encoded WhatsApp receipt.
 */
export function buildWhatsAppReceiptUrl({
  orderId,
  items,
  customer,
  subtotal,
  deliveryFee = DEFAULT_DELIVERY_FEE,
  total,
  phoneNumber,
}) {
  const rawNumber = phoneNumber ?? import.meta.env.VITE_WHATSAPP_NUMBER ?? '';
  const sanitizedNumber = String(rawNumber).replace(/\D/g, '');
  const message = buildWhatsAppReceiptText({
    orderId,
    items,
    customer,
    subtotal,
    deliveryFee,
    total,
  });

  const encodedText = encodeURIComponent(message);
  return sanitizedNumber
    ? `https://wa.me/${sanitizedNumber}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`;
}
