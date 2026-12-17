import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-grid">
          <nav className="footer-col" aria-labelledby="footer-categories-heading">
            <h2 id="footer-categories-heading">Categories</h2>
            <ul>
              <li><Link to="/category/cakes">Cakes</Link></li>
              <li><Link to="/category/biscuits-cookies">Biscuits &amp; Cookies</Link></li>
              <li><Link to="/category/pastries">Pastries</Link></li>
              <li><Link to="/category/traditional-sweets">Traditional Sweets</Link></li>
              <li><Link to="/category/breads-buns">Breads &amp; Buns</Link></li>
              <li><Link to="/category/pizzas">Pizzas</Link></li>
              <li><Link to="/category/donuts">Donuts</Link></li>
              <li><Link to="/category/fast-food">Fast Food</Link></li>
            </ul>
          </nav>

          <nav className="footer-col" aria-labelledby="footer-company-heading">
            <h2 id="footer-company-heading">Company</h2>
            <ul>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><a href="tel:+923464718877">Customer Support</a></li>
              <li><Link to="/contact?subject=feedback">Feedback</Link></li>
            </ul>
          </nav>

          <nav className="footer-col" aria-labelledby="footer-services-heading">
            <h2 id="footer-services-heading">Services</h2>
            <ul>
              <li><Link to="/contact?subject=bulk">Bulk &amp; B2B Orders</Link></li>
              <li><Link to="/gifting">Art of Gifting</Link></li>
              <li><Link to="/contact?subject=custom-cake">Custom Cakes</Link></li>
              <li><Link to="/menu">Browse Menu</Link></li>
            </ul>
          </nav>

          <div className="footer-col">
            <h2>Enter the world of Malva</h2>
            <p className="newsletter-text">News, Bakery Creations &amp; Latest events in stores.</p>
            <ul className="social-links">
              <li>
                <a
                  href="https://www.facebook.com/malvasweetsandbakers/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  FB
                </a>
              </li>
              <li>
                <span className="social-badge">
                  <span className="visually-hidden">Instagram (coming soon)</span>
                  <span aria-hidden="true">IG</span>
                </span>
              </li>
              <li>
                <span className="social-badge">
                  <span className="visually-hidden">Twitter (coming soon)</span>
                  <span aria-hidden="true">TW</span>
                </span>
              </li>
            </ul>

            <address id="footer-contact" className="contact-details">
              <p>Karmani Shah Road, Chung Multan Road</p>
              <p>Lahore, Punjab 54600</p>
              <p>
                Call Us: <a href="tel:+923464718877">0346 4718877</a>
              </p>
              <p>
                <a href="mailto:malvasweetsandbakers@gmail.com">malvasweetsandbakers@gmail.com</a>
              </p>
            </address>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Malva Sweets &amp; Bakers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
