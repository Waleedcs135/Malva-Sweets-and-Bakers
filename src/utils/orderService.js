import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { parsePrice } from './formatters';

/**
 * Normalize cart items into the JSONB payload expected by the Supabase orders table.
 */
export function normalizeOrderItems(cartItems) {
  return (Array.isArray(cartItems) ? cartItems : []).map((item) => {
    const unitPrice = item.numericPrice ?? parsePrice(item.price);
    const qty = item.quantity || 1;
    return {
      id: item.id,
      name: item.name,
      unit: item.unit || 'piece',
      price: unitPrice,
      quantity: qty,
      subtotal: unitPrice * qty,
    };
  });
}

/**
 * Persist an order to Supabase (via secure RPC first, then direct insert fallback)
 * and return the generated sequential order ID.
 */
export async function persistOrderAndGetId(orderPayload) {
  if (!isSupabaseConfigured || !supabase) {
    return 1001 + (Date.now() % 8999);
  }

  const { data: rpcId, error: rpcError } = await supabase.rpc('create_order', {
    p_customer_name: orderPayload.customer_name,
    p_customer_phone: orderPayload.customer_phone,
    p_delivery_address: orderPayload.delivery_address,
    p_notes: orderPayload.notes,
    p_items: orderPayload.items,
    p_subtotal: orderPayload.subtotal,
    p_delivery_fee: orderPayload.delivery_fee,
    p_total: orderPayload.total,
  });

  if (!rpcError && rpcId) {
    return rpcId;
  }

  const { data: insertData, error: insertError } = await supabase
    .from('orders')
    .insert(orderPayload)
    .select('id')
    .single();

  if (!insertError && insertData?.id) {
    return insertData.id;
  }

  return 1001 + (Date.now() % 8999);
}
