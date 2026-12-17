import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AboutPage.css';

const PILLARS = [
  {
    number: '01',
    title: 'Pure Ingredients',
    description:
      'Every batch begins with real dairy butter, fresh farm cream, Belgian cocoa, and aromatic cardamom—never shortcuts.',
  },
  {
    number: '02',
    title: 'Daily Fresh Baking',
    description:
      'Our ovens start before dawn so loaves, tea cakes, pastries, and crispy rusks reach your table warm and fragrant.',
  },
  {
    number: '03',
    title: 'Traditional Mithai',
    description:
      'Slow-simmered khoya barfi, rose-scented gulab jamun, and nut-studded sohan halwa prepared by seasoned halwais.',
  },
  {
    number: '04',
    title: 'Celebration Cakes',
    description:
      'From timeless fresh cream pineapple sponges to bespoke multi-tier wedding cakes crafted for life’s milestones.',
  },
];

const AboutPage = () => {
  useEffect(() => {
    document.title = 'Our Tradition | Malva Sweets & Bakers';
  }, []);

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Our Tradition</li>
          </ol>
        </nav>

        <header className="page-header">
          <p className="page-eyebrow">Heritage &amp; Craft</p>
          <h1 className="page-title">The Classic Baking Tradition</h1>
          <p className="page-lead">
            Malva Sweets &amp; Bakers celebrates Pakistan’s warmth and hospitality through honest baking, time-honored sweets, and memorable gatherings.
          </p>
        </header>

        <div className="about-story-grid animate-fade-in">
          <div className="about-story-media">
            <img
              src="/images/hero-tea-cake.webp"
              alt="Freshly baked Malva Plain Tea Cake"
            />
          </div>

          <div className="about-story-copy">
            <h2>Baked with Care, Shared with Joy</h2>
            <p>
              What started as a neighborhood passion for golden tea cakes and hand-rolled mithai has grown into a trusted destination on Karmani Shah Road, Chung Multan Road, Lahore.
            </p>
            <p>
              Whether it is an afternoon cup of chai paired with crisp zeera biscuits, a family dinner topped off with chocolate fudge cake, or festive Eid gift baskets, every creation carries the same promise of quality and warmth.
            </p>
            <Link to="/menu" className="btn-primary">
              Explore Our Menu
            </Link>
          </div>
        </div>

        <section className="about-pillars-section" aria-labelledby="pillars-heading">
          <h2 id="pillars-heading" className="about-pillars-title">
            Our Craftsmanship Pillars
          </h2>
          <ul className="about-pillars-grid">
            {PILLARS.map((pillar) => (
              <li key={pillar.number} className="about-pillar-card">
                <div className="about-pillar-number">{pillar.number}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="about-visit-band">
          <div className="about-visit-info">
            <h2>Visit Our Flagship Bakery</h2>
            <p>
              Karmani Shah Road, Chung Multan Road, Lahore, Punjab 54600 &middot; Open daily from 8:00 AM to 11:00 PM.
            </p>
          </div>
          <div className="about-visit-actions">
            <Link to="/contact" className="btn-primary">
              Contact &amp; Directions
            </Link>
            <Link to="/gifting" className="btn-outline">
              Gifting Collection
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default AboutPage;
