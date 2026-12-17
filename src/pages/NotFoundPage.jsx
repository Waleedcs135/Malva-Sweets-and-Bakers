import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';

const NotFoundPage = () => {
  useEffect(() => {
    document.title = 'Page Not Found | Malva Sweets & Bakers';
  }, []);

  return (
    <section className="page-shell">
      <div className="container">
        <div className="not-found-card animate-fade-in">
          <p className="not-found-code" aria-hidden="true">
            404
          </p>
          <h1>Page Not Found</h1>
          <p>
            The page you requested could not be found. Explore our fresh bakery menu or return to the storefront home.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn-primary">
              Return Home
            </Link>
            <Link to="/menu" className="btn-outline">
              Browse Menu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFoundPage;
