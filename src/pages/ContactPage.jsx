import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './ContactPage.css';

const SUBJECT_MAP = {
  general: 'General Inquiry',
  'custom-cake': 'Custom Cake Order',
  gifting: 'Corporate & Festive Gifting',
  bulk: 'Bulk & B2B Orders',
  feedback: 'Customer Feedback',
};

const TOPIC_OPTIONS = Object.entries(SUBJECT_MAP).map(([value, label]) => ({
  value,
  label,
}));

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject');
  const resolvedSubject =
    initialSubject && SUBJECT_MAP[initialSubject] ? initialSubject : 'general';

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    topic: null,
    message: '',
  });
  const [whatsappUrl, setWhatsappUrl] = useState('');

  useEffect(() => {
    document.title = 'Contact & Locations | Malva Sweets & Bakers';
  }, []);

  const currentTopic = form.topic ?? resolvedSubject;

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const topicLabel = SUBJECT_MAP[currentTopic] || 'General Inquiry';
    const lines = [
      '*Malva Sweets & Bakers — Customer Inquiry*',
      `*Topic:* ${topicLabel}`,
      `*Name:* ${form.name.trim()}`,
      `*Phone:* ${form.phone.trim()}`,
    ];

    if (form.email.trim()) {
      lines.push(`*Email:* ${form.email.trim()}`);
    }

    lines.push('', `*Message:*`, form.message.trim());

    const rawNumber = import.meta.env.VITE_WHATSAPP_NUMBER ?? '';
    const sanitizedNumber = String(rawNumber).replace(/\D/g, '');
    const encoded = encodeURIComponent(lines.join('\n'));
    const url = sanitizedNumber
      ? `https://wa.me/${sanitizedNumber}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    setWhatsappUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Contact &amp; Locations</li>
          </ol>
        </nav>

        <header className="page-header">
          <p className="page-eyebrow">Get in Touch</p>
          <h1 className="page-title">Contact &amp; Locations</h1>
          <p className="page-lead">
            Visit our bakery in Lahore or reach out directly for custom celebration cakes, bulk mithai boxes, and corporate gifting inquiries.
          </p>
        </header>

        <div className="contact-layout animate-fade-in">
          <aside className="contact-info-card" aria-labelledby="location-heading">
            <h2 id="location-heading" className="contact-card-title">
              Flagship Store
            </h2>

            <address className="contact-address">
              <div className="contact-detail-group">
                <h3>Address</h3>
                <p>
                  Karmani Shah Road, Chung Multan Road
                  <br />
                  Lahore, Punjab 54600, Pakistan
                </p>
              </div>

              <div className="contact-detail-group">
                <h3>Phone &amp; WhatsApp</h3>
                <p>
                  <a href="tel:+923464718877">0346 4718877</a>
                </p>
              </div>

              <div className="contact-detail-group">
                <h3>Email</h3>
                <p>
                  <a href="mailto:malvasweetsandbakers@gmail.com">
                    malvasweetsandbakers@gmail.com
                  </a>
                </p>
              </div>

              <div className="contact-detail-group">
                <h3>Bakery Hours</h3>
                <p>Monday &ndash; Sunday: 8:00 AM &ndash; 11:00 PM</p>
              </div>

              <div className="contact-detail-group">
                <h3>Social</h3>
                <p>
                  <a
                    className="contact-social-link"
                    href="https://www.facebook.com/malvasweetsandbakers/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
                    </svg>
                    <span>Facebook &mdash; Malva Sweets &amp; Bakers</span>
                  </a>
                </p>
              </div>
            </address>

            <div className="contact-services-box">
              <h3>Special Services</h3>
              <ul>
                <li>Custom birthday, anniversary &amp; wedding cakes</li>
                <li>Corporate &amp; festive Eid gifting hampers</li>
                <li>Bulk B2B &amp; event catering orders</li>
              </ul>
            </div>
          </aside>

          <div className="contact-form-card">
            <h2 id="contact-form-heading" className="contact-card-title">
              Send an Inquiry
            </h2>

            <form aria-labelledby="contact-form-heading" onSubmit={handleSubmit}>
              <div className="contact-field">
                <label htmlFor="contact-name">
                  Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  placeholder="e.g. Bilal Ahmed"
                  value={form.name}
                  onChange={handleFieldChange}
                />
                <span className="form-error-msg">Please enter your full name.</span>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-phone">
                  Phone / WhatsApp Number <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  required
                  placeholder="e.g. 0300 1234567"
                  value={form.phone}
                  onChange={handleFieldChange}
                />
                <span className="form-error-msg">Please enter a contact phone number.</span>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address (Optional)</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleFieldChange}
                />
                <span className="form-error-msg">
                  Please enter a valid email address (you@example.com).
                </span>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-topic">Inquiry Topic</label>
                <select
                  id="contact-topic"
                  name="topic"
                  value={currentTopic}
                  onChange={handleFieldChange}
                >
                  {TOPIC_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Share cake flavors, event date, box quantities, or questions..."
                  value={form.message}
                  onChange={handleFieldChange}
                />
                <span className="form-error-msg">Please include a brief message.</span>
              </div>

              <button type="submit" className="btn-primary">
                Send Inquiry via WhatsApp
              </button>
            </form>

            {whatsappUrl && (
              <output className="contact-confirmation">
                Your inquiry is ready for WhatsApp. If a new tab did not open automatically, use the link below.
                <div className="contact-confirmation-links">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    Open WhatsApp Message
                  </a>
                  <a href="mailto:malvasweetsandbakers@gmail.com">
                    Email Us Instead
                  </a>
                </div>
              </output>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
