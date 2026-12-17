import { useCart } from '../context/useCart';
import './CartDrawer.css';

const CartToast = () => {
  const { toast } = useCart();

  return (
    <output className="cart-toast-region" aria-live="polite" aria-atomic="true">
      {toast && (
        <div className="cart-toast" key={toast.id}>
          {toast.product?.image && (
            <div className="cart-toast-image">
              <img src={toast.product.image} alt="" />
            </div>
          )}
          <div className="cart-toast-content">
            <p>{toast.product?.name}</p>
            <span>{toast.message}</span>
            {toast.actionUrl && (
              <a
                href={toast.actionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cart-toast-link"
              >
                {toast.actionLabel || 'Open link'}
              </a>
            )}
          </div>
          <div className="cart-toast-check" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
              focusable="false"
            >
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
        </div>
      )}
    </output>
  );
};

export default CartToast;
