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
                  className="social-facebook"
                  href="https://www.facebook.com/malvasweetsandbakers/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.28-.12-2.42-.12-2.4 0-4.03 1.46-4.03 4.14v2.3H7.4V13h2.85v8h3.25Z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  className="social-instagram"
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  className="social-twitter"
                  href="https://twitter.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  title="Twitter"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M21.5 6.6a7.7 7.7 0 0 1-2.2.6 3.9 3.9 0 0 0 1.7-2.1 7.8 7.8 0 0 1-2.4.9 3.8 3.8 0 0 0-6.5 3.5A10.9 10.9 0 0 1 4.2 5.5a3.8 3.8 0 0 0 1.2 5.1 3.8 3.8 0 0 1-1.7-.5v.1a3.8 3.8 0 0 0 3.1 3.7 3.9 3.9 0 0 1-1.7.1 3.8 3.8 0 0 0 3.6 2.6A7.7 7.7 0 0 1 2.5 18.2a10.8 10.8 0 0 0 5.9 1.7c7.1 0 11-5.9 11-11v-.5a7.8 7.8 0 0 0 2.1-1.8Z" />
                  </svg>
                </a>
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
