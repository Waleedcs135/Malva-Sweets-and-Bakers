import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { formatPKR, parsePrice } from '../utils/formatters';
import { normalizeOrderItems, persistOrderAndGetId } from '../utils/orderService';
import {
  DEFAULT_DELIVERY_FEE,
  buildWhatsAppReceiptUrl,
} from '../utils/whatsappReceipt';
import './CheckoutPage.css';

const INITIAL_CUSTOMER = {
  name: '',
  phone: '',
  address: '',
  notes: '',
};

const CheckoutPage = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    showToast,
    totalPrice,
  } = useCart();

  const [customer, setCustomer] = useState(INITIAL_CUSTOMER);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const confirmedHeadingRef = useRef(null);

  useEffect(() => {
    document.title = confirmedOrder
      ? `Order #MSB-${confirmedOrder.orderId} | Malva Sweets & Bakers`
      : 'Checkout | Malva Sweets & Bakers';
  }, [confirmedOrder]);

  useEffect(() => {
    if (confirmedOrder) {
      confirmedHeadingRef.current?.focus();
    }
  }, [confirmedOrder]);

  const deliveryFee = cartItems.length > 0 ? DEFAULT_DELIVERY_FEE : 0;
  const grandTotal = totalPrice + deliveryFee;

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cartItems.length === 0) return;

    setSubmitError('');
    setSubmitting(true);

    try {
      const normalizedItems = normalizeOrderItems(cartItems);
      const trimmedCustomer = {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        notes: customer.notes.trim(),
      };

      const orderId = await persistOrderAndGetId({
        customer_name: trimmedCustomer.name,
        customer_phone: trimmedCustomer.phone,
        delivery_address: trimmedCustomer.address,
        notes: trimmedCustomer.notes,
        items: normalizedItems,
        subtotal: totalPrice,
        delivery_fee: deliveryFee,
        total: grandTotal,
        status: 'whatsapp_initiated',
      });

      const whatsappUrl = buildWhatsAppReceiptUrl({
        orderId,
        items: cartItems,
        customer: trimmedCustomer,
        subtotal: totalPrice,
        deliveryFee,
        total: grandTotal,
      });

      const firstProductImage = cartItems[0]?.image || '/images/logo.webp';
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      setConfirmedOrder({
        orderId,
        whatsappUrl,
        items: normalizedItems,
        subtotal: totalPrice,
        deliveryFee,
        total: grandTotal,
      });

      clearCart();
      setCustomer(INITIAL_CUSTOMER);

      showToast(
        'Order logged! Opening WhatsApp receipt...',
        { name: `Order #MSB-${orderId}`, image: firstProductImage },
        { actionUrl: whatsappUrl, actionLabel: 'Open WhatsApp Receipt' }
      );
    } catch (err) {
      setSubmitError(err?.message || 'Unable to complete checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Checkout</li>
          </ol>
        </nav>

        <header className="page-header">
          <p className="page-eyebrow">WhatsApp Order</p>
          <h1 className="page-title">Checkout</h1>
        </header>

        {confirmedOrder ? (
          <div className="checkout-confirmed-card animate-fade-in">
            <span className="checkout-confirmed-id">
              Order #MSB-{confirmedOrder.orderId}
            </span>
            <h2 ref={confirmedHeadingRef} tabIndex={-1}>
              Thank You for Your Order!
            </h2>
            <p>
              Your order details have been logged. Please send the pre-filled WhatsApp receipt to confirm delivery with our team.
            </p>

            <ul className="checkout-confirmed-items">
              {confirmedOrder.items.map((item, idx) => (
                <li key={`${item.id}-${idx}`}>
                  <span>
                    {item.name} &times; {item.quantity}
                  </span>
                  <strong>{formatPKR(item.subtotal)}</strong>
                </li>
              ))}
              <li>
                <span>Delivery Fee</span>
                <strong>{formatPKR(confirmedOrder.deliveryFee)}</strong>
              </li>
              <li>
                <strong>Grand Total</strong>
                <strong>{formatPKR(confirmedOrder.total)}</strong>
              </li>
            </ul>

            <div className="checkout-confirmed-actions">
              <a
                href={confirmedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Open WhatsApp Receipt
              </a>
              <Link to="/menu" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="checkout-empty-state animate-fade-in">
            <h2>Your Cart is Empty</h2>
            <p>
              Add fresh cakes, traditional sweets, or bakery treats to your bag before checking out.
            </p>
            <Link to="/menu" className="btn-primary">
              Browse Full Menu
            </Link>
          </div>
        ) : (
          <div className="checkout-layout animate-fade-in">
            <div className="checkout-form-panel">
              <h2 id="checkout-form-heading" className="checkout-panel-title">
                Delivery Details
              </h2>
              <p className="checkout-panel-intro">
                Complete your delivery address below to generate an instant WhatsApp order receipt.
              </p>

              {submitError && (
                <div className="checkout-submit-error" role="alert">
                  {submitError}
                </div>
              )}

              <form aria-labelledby="checkout-form-heading" onSubmit={handleCheckoutSubmit}>
                <div className="checkout-form-field">
                  <label htmlFor="checkout-page-name">
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="checkout-page-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    placeholder="e.g. Ayesha Khan"
                    value={customer.name}
                    onChange={handleFieldChange}
                  />
                  <span className="form-error-msg">Please enter your full name.</span>
                </div>

                <div className="checkout-form-field">
                  <label htmlFor="checkout-page-phone">
                    Phone / WhatsApp Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="checkout-page-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    required
                    placeholder="e.g. 0300 1234567"
                    value={customer.phone}
                    onChange={handleFieldChange}
                  />
                  <span className="form-error-msg">Please enter your phone number.</span>
                </div>

                <div className="checkout-form-field">
                  <label htmlFor="checkout-page-address">
                    Delivery Address <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="checkout-page-address"
                    name="address"
                    autoComplete="street-address"
                    required
                    rows={3}
                    placeholder="House, street, block, landmark, city"
                    value={customer.address}
                    onChange={handleFieldChange}
                  />
                  <span className="form-error-msg">Please enter your delivery address.</span>
                </div>

                <div className="checkout-form-field">
                  <label htmlFor="checkout-page-notes">Order Notes (Optional)</label>
                  <textarea
                    id="checkout-page-notes"
                    name="notes"
                    rows={2}
                    placeholder="Cake inscription, delivery time preference, etc."
                    value={customer.notes}
                    onChange={handleFieldChange}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary checkout-submit-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Logging Order...'
                    : `Place Order via WhatsApp — ${formatPKR(grandTotal)}`}
                </button>
              </form>
            </div>

            <aside className="checkout-summary-panel" aria-labelledby="checkout-summary-heading">
              <h2 id="checkout-summary-heading" className="checkout-panel-title">
                Order Summary
              </h2>

              <ul className="checkout-summary-items">
                {cartItems.map((item) => {
                  const unitPrice = item.numericPrice ?? parsePrice(item.price);
                  return (
                    <li key={item.id} className="checkout-summary-item">
                      <div className="checkout-summary-thumb">
                        <img src={item.image} alt={item.name} loading="lazy" />
                      </div>
                      <div className="checkout-summary-info">
                        <h3 className="checkout-summary-name">{item.name}</h3>
                        <p className="checkout-summary-unit">{item.price}</p>
                        <div className="checkout-summary-controls">
                          <div className="checkout-stepper">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              &minus;
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="checkout-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="checkout-summary-line-total">
                        {formatPKR(unitPrice * item.quantity)}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <dl className="checkout-totals">
                <div className="checkout-total-row">
                  <dt>Subtotal</dt>
                  <dd>{formatPKR(totalPrice)}</dd>
                </div>
                <div className="checkout-total-row">
                  <dt>Delivery Fee</dt>
                  <dd>{formatPKR(deliveryFee)}</dd>
                </div>
                <div className="checkout-total-row checkout-grand-row">
                  <dt>Grand Total</dt>
                  <dd>{formatPKR(grandTotal)}</dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};

export default CheckoutPage;
