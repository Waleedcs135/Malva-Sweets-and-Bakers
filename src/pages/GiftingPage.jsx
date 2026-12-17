import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { giftingCategories, allProducts } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from '../components/ProductCard';
import './GiftingPage.css';

const GIFTING_SLUGS = new Set(giftingCategories.map((c) => c.slug));

const fallbackGiftProducts = allProducts
  .filter((p) => GIFTING_SLUGS.has(p.categorySlug) && p.in_stock !== false)
  .map(normalizeProduct);

const GiftingPage = () => {
  const [giftProducts, setGiftProducts] = useState(fallbackGiftProducts);

  useEffect(() => {
    document.title = 'Art of Gifting | Malva Sweets & Bakers';
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;

    async function fetchGiftProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, categories!inner(slug)')
          .in('categories.slug', [...GIFTING_SLUGS])
          .eq('in_stock', true)
          .order('created_at', { ascending: false });

        if (!isMounted) return;

        if (!error && data && data.length > 0) {
          setGiftProducts(data.map(normalizeProduct));
        }
      } catch {
        // Keep fallback gifting items on error
      }
    }

    fetchGiftProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Gifting</li>
          </ol>
        </nav>

        <header className="page-header">
          <p className="page-eyebrow">Art of Gifting</p>
          <h1 className="page-title">Thoughtfully Crafted Gifts</h1>
          <p className="page-lead">
            Celebrate weddings, Eid, birthdays, and corporate milestones with handcrafted mithai baskets, royal butter cookie tins, and signature celebration cakes.
          </p>
        </header>

        <section className="gifting-page-collections" aria-labelledby="gift-collections-heading">
          <h2 id="gift-collections-heading" className="gifting-section-heading">
            Curated Collections
          </h2>
          <ul className="gifting-page-grid">
            {giftingCategories.map((cat) => (
              <li key={cat.id}>
                <Link to={`/category/${cat.slug}`} className="gifting-collection-card">
                  <div className="gifting-collection-media">
                    <img src={cat.image} alt="" loading="lazy" />
                  </div>
                  <div className="gifting-collection-body">
                    <h3>{cat.name}</h3>
                    <span className="gifting-collection-link">Explore Collection &rarr;</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="gifting-products-section" aria-labelledby="gift-boxes-heading">
          <h2 id="gift-boxes-heading" className="gifting-section-heading">
            Ready-to-Order Gift Boxes
          </h2>
          <ul className="products-grid">
            {giftProducts.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>

        <aside className="gifting-bespoke-banner">
          <h2>Custom &amp; Corporate Gifting</h2>
          <p>
            Planning wedding favors, festive corporate hampers, or large family boxes? Our team can customize assortments, ribbons, and packaging to match your occasion.
          </p>
          <div className="gifting-bespoke-actions">
            <Link to="/contact?subject=gifting" className="btn-primary">
              Request Custom Quote
            </Link>
            <a href="tel:+923464718877" className="btn-outline">
              Call 0346 4718877
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default GiftingPage;
