import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { formatPKR } from '../../utils/formatters';
import './AdminShared.css';
import './AdminOrders.css';

const ORDER_STATUSES = [
  { value: 'whatsapp_initiated', label: 'WhatsApp Initiated' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

async function fetchOrders() {
  const { data, error: fetchError } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (fetchError) throw fetchError;
  return data || [];
}

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Orders | Malva Admin';
  }, []);

  const refreshOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (err) {
      setError(err?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const data = await fetchOrders();
        if (!isMounted) return;
        setOrders(data);
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Failed to load orders.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);

      if (updateError) throw updateError;
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status: nextStatus } : order))
      );
    } catch (err) {
      setError(err?.message || 'Failed to update order status.');
    }
  };

  const visibleOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    if (!matchesStatus) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const idLabel = `#msb-${order.id}`.toLowerCase();
    return (
      idLabel.includes(q) ||
      String(order.id).includes(q) ||
      (order.customer_name || '').toLowerCase().includes(q) ||
      (order.customer_phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <section>
      <div className="admin-section-header">
        <h1>WhatsApp Orders</h1>
        <search className="admin-filter-row">
          <label htmlFor="order-search-input" className="visually-hidden">
            Search orders
          </label>
          <input
            id="order-search-input"
            type="search"
            className="admin-order-search"
            enterKeyHint="search"
            placeholder="Search ID, name, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <label htmlFor="order-status-filter" className="admin-filter-label">
            Filter:
          </label>
          <select
            id="order-status-filter"
            className="admin-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses ({orders.length})</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={refreshOrders}
          >
            Refresh
          </button>
        </search>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          {error}
        </div>
      )}

      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable (WCAG 2.1.1)
        tabIndex={0}
        aria-labelledby="orders-table-caption"
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption id="orders-table-caption">
            Customer Orders ({visibleOrders.length})
          </caption>
          <thead>
            <tr>
              <th scope="col">Order ID</th>
              <th scope="col">Date</th>
              <th scope="col">Customer</th>
              <th scope="col">Items</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading orders...</td>
              </tr>
            ) : visibleOrders.length === 0 ? (
              <tr>
                <td colSpan={6}>No orders match the current filter.</td>
              </tr>
            ) : (
              visibleOrders.map((order) => {
                const items = Array.isArray(order.items) ? order.items : [];
                return (
                  <tr key={order.id}>
                    <th data-label="Order ID" scope="row">
                      #MSB-{order.id}
                    </th>
                    <td data-label="Date">
                      {order.created_at ? (
                        <time dateTime={order.created_at}>
                          {new Date(order.created_at).toLocaleString('en-PK', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </time>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td data-label="Customer">
                      <div>
                        <strong>{order.customer_name}</strong>
                      </div>
                      <div>
                        <a href={`tel:${order.customer_phone}`}>{order.customer_phone}</a>
                      </div>
                      <div className="admin-order-meta">
                        {order.delivery_address}
                      </div>
                      {order.notes && (
                        <div className="admin-order-note">
                          Note: {order.notes}
                        </div>
                      )}
                    </td>
                    <td data-label="Items">
                      <ul className="admin-order-items">
                        {items.map((item, idx) => (
                          <li key={`${order.id}-${idx}`}>
                            {item.name} × {item.quantity} ({formatPKR(item.subtotal)})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td data-label="Total">
                      <div>
                        <strong>{formatPKR(order.total)}</strong>
                      </div>
                      <div className="admin-order-breakdown">
                        Sub: {formatPKR(order.subtotal)} + Del: {formatPKR(order.delivery_fee)}
                      </div>
                    </td>
                    <td data-label="Status">
                      <select
                        className="admin-status-select"
                        aria-label={`Status for order #MSB-${order.id}`}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
};

export default AdminOrders;
