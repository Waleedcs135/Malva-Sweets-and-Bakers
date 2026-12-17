import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/useCart';
import { allProducts } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from './ProductCard';
import './Featured.css';

const fallbackFeatured = allProducts
  .filter((p) => p.is_featured && p.in_stock !== false)
  .map(normalizeProduct);

const Featured = () => {
  const { addToCart } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState(fallbackFeatured);
  const [leadAdded, setLeadAdded] = useState(false);
  const leadTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (leadTimerRef.current) {
        clearTimeout(leadTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isMounted = true;

    async function fetchFeatured() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_featured', true)
          .eq('in_stock', true)
          .order('created_at', { ascending: false });

        if (!isMounted) return;

        if (!error && data && data.length > 0) {
          setFeaturedProducts(data.map(normalizeProduct));
        }
      } catch {
        // Keep fallback featured items on error
      }
    }

    fetchFeatured();

    return () => {
      isMounted = false;
    };
  }, []);

  const leadProduct = featuredProducts[0] || normalizeProduct(allProducts[2]);
  const extraFeatured = featuredProducts.slice(1);

  const handleLeadAdd = () => {
    addToCart(leadProduct);
    setLeadAdded(true);
    if (leadTimerRef.current) {
      clearTimeout(leadTimerRef.current);
    }
    leadTimerRef.current = setTimeout(() => {
      setLeadAdded(false);
    }, 1200);
  };

  return (
    <>
      <section
        className="featured-section"
        style={{
          backgroundImage: `linear-gradient(rgba(17, 17, 17, 0.7), rgba(17, 17, 17, 0.7)), url('${leadProduct.image || '/images/featured-chocolate-cake.webp'}')`,
        }}
      >
        <div className="featured-container">
          <div className="featured-content">
            <h2 className="featured-title">Signature {leadProduct.name}</h2>
            <p className="featured-desc">
              {leadProduct.description ||
                'Experience our most loved, rich and decadent chocolate fudge cake. Made with premium Belgian chocolate and layered with our signature fudge frosting.'}
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={handleLeadAdd}
            >
              {leadAdded ? '✓ Added to Cart' : `Order Now — ${leadProduct.price}`}
              <span className="visually-hidden"> for {leadProduct.name}</span>
            </button>
          </div>
        </div>
      </section>

      {extraFeatured.length > 0 && (
        <section className="section featured-extras-section">
          <div className="container">
            <h2 className="section-title">Featured Creations</h2>
            <ul className="products-grid">
              {extraFeatured.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
};

export default Featured;
