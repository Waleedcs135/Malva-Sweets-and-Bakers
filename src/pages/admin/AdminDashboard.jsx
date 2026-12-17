import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import './AdminShared.css';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <a href="#admin-main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-brand">
            <img src="/images/logo.webp" alt="Malva Sweets & Bakers" />
            <span className="admin-brand-title">Malva Admin</span>
          </div>

          <nav className="admin-nav" aria-label="Admin">
            <ul className="admin-nav-list">
              <li>
                <NavLink
                  to="/admin"
                  end
                  className={({ isActive }) => `admin-tab ${isActive ? 'active' : ''}`}
                >
                  Overview
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/products"
                  className={({ isActive }) => `admin-tab ${isActive ? 'active' : ''}`}
                >
                  Products
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/categories"
                  className={({ isActive }) => `admin-tab ${isActive ? 'active' : ''}`}
                >
                  Categories
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/orders"
                  className={({ isActive }) => `admin-tab ${isActive ? 'active' : ''}`}
                >
                  Orders
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="admin-topbar-actions">
            <Link to="/" className="admin-btn admin-btn-outline admin-btn-sm">
              View Storefront
            </Link>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main id="admin-main-content" className="admin-main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminDashboard;
