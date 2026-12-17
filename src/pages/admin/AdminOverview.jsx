import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatPKR } from '../../utils/formatters';
import './AdminShared.css';
import './AdminOverview.css';

const STATUS_LABELS = {
  whatsapp_initiated: 'WhatsApp Initiated',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

async function fetchOverviewData() {
  const [prodsRes, catsRes, ordersRes] = await Promise.all([
    supabase.from('products').select('id, in_stock, is_featured'),
    supabase.from('categories').select('id, is_active'),
    supabase
      .from('orders')
      .select('id, customer_name, customer_phone, total, status, created_at')
      .order('created_at', { ascending: false }),
  ]);

  if (prodsRes.error) throw prodsRes.error;
  if (catsRes.error) throw catsRes.error;
  if (ordersRes.error) throw ordersRes.error;

  const products = prodsRes.data || [];
  const categories = catsRes.data || [];
  const orders = ordersRes.data || [];

  const inStockCount = products.filter((p) => p.in_stock).length;
  const featuredCount = products.filter((p) => p.is_featured).length;
  const activeCategoriesCount = categories.filter((c) => c.is_active).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'whatsapp_initiated').length;
  const orderVolume = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return {
    stats: {
      totalProducts: products.length,
      inStockCount,
      featuredCount,
      totalCategories: categories.length,
      activeCategoriesCount,
      totalOrders: orders.length,
      pendingOrdersCount,
      orderVolume,
    },
    recentOrders: orders.slice(0, 5),
  };
}

const INITIAL_STATS = {
  totalProducts: 0,
  inStockCount: 0,
  featuredCount: 0,
  totalCategories: 0,
  activeCategoriesCount: 0,
  totalOrders: 0,
  pendingOrdersCount: 0,
  orderVolume: 0,
};

const AdminOverview = () => {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Overview | Malva Admin';
  }, []);

  const refreshOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOverviewData();
      setStats(data.stats);
      setRecentOrders(data.recentOrders);
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const data = await fetchOverviewData();
        if (!isMounted) return;
        setStats(data.stats);
        setRecentOrders(data.recentOrders);
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Failed to load dashboard overview.');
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

  return (
    <section>
      <div className="admin-section-header">
        <h1>Storefront Overview</h1>
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          onClick={refreshOverview}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          {error}
        </div>
      )}

      <div className="admin-kpi-grid" aria-busy={loading}>
        <div className="admin-kpi-card">
          <p className="admin-kpi-label">Total Products</p>
          <p className="admin-kpi-value">{loading ? '—' : stats.totalProducts}</p>
          <p className="admin-kpi-sub">
            {stats.inStockCount} in stock &middot; {stats.featuredCount} featured
          </p>
        </div>

        <div className="admin-kpi-card">
          <p className="admin-kpi-label">Categories</p>
          <p className="admin-kpi-value">{loading ? '—' : stats.totalCategories}</p>
          <p className="admin-kpi-sub">
            {stats.activeCategoriesCount} active on storefront
          </p>
        </div>

        <div className="admin-kpi-card">
          <p className="admin-kpi-label">Total Orders</p>
          <p className="admin-kpi-value">{loading ? '—' : stats.totalOrders}</p>
          <p className="admin-kpi-sub">
            {stats.pendingOrdersCount} awaiting confirmation
          </p>
        </div>

        <div className="admin-kpi-card">
          <p className="admin-kpi-label">Order Volume</p>
          <p className="admin-kpi-value">
            {loading ? '—' : formatPKR(stats.orderVolume)}
          </p>
          <p className="admin-kpi-sub">Excludes cancelled orders</p>
        </div>
      </div>

      <div className="admin-quick-actions">
        <Link to="/admin/products" className="admin-quick-card">
          <strong>Manage Products</strong>
          <span>Add items, adjust prices &amp; toggle stock &rarr;</span>
        </Link>
        <Link to="/admin/categories" className="admin-quick-card">
          <strong>Manage Categories</strong>
          <span>Update display order &amp; category visibility &rarr;</span>
        </Link>
        <Link to="/admin/orders" className="admin-quick-card">
          <strong>View All Orders</strong>
          <span>Review WhatsApp receipts &amp; update status &rarr;</span>
        </Link>
        <Link to="/" className="admin-quick-card">
          <strong>Open Storefront</strong>
          <span>Preview the live Malva bakery website &rarr;</span>
        </Link>
      </div>

      <div className="admin-overview-table-header">
        <h2>Recent Orders</h2>
        <Link to="/admin/orders" className="admin-btn admin-btn-outline admin-btn-sm">
          View All Orders
        </Link>
      </div>

      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable (WCAG 2.1.1)
        tabIndex={0}
        aria-labelledby="recent-orders-caption"
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption id="recent-orders-caption">
            Latest 5 Customer Orders
          </caption>
          <thead>
            <tr>
              <th scope="col">Order ID</th>
              <th scope="col">Date</th>
              <th scope="col">Customer</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5}>Loading recent orders...</td>
              </tr>
            ) : recentOrders.length === 0 ? (
              <tr>
                <td colSpan={5}>No orders recorded yet.</td>
              </tr>
            ) : (
              recentOrders.map((order) => (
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
                    <strong>{order.customer_name}</strong> ({order.customer_phone})
                  </td>
                  <td data-label="Total">
                    <strong>{formatPKR(order.total)}</strong>
                  </td>
                  <td data-label="Status">
                    <span className={`admin-status-badge status-${order.status}`}>
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
};

export default AdminOverview;
