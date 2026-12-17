import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { allProducts, categoriesList, giftingCategories } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useCart } from '../context/useCart';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

function findMockCategory(product) {
  if (!product) return null;
  return (
    categoriesList.find(
      (c) => c.id === product.categoryId || c.slug === product.categorySlug
    ) ||
    giftingCategories.find(
      (c) => c.id === product.categoryId || c.slug === product.categorySlug
    ) ||
    null
  );
}

function getMockProductAndRelated(productId) {
  const raw = allProducts.find((p) => p.id === productId);
  if (!raw) {
    return { product: null, category: null, related: [] };
  }
  const product = normalizeProduct(raw);
  const category = findMockCategory(product);
  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        p.in_stock !== false &&
        (p.categorySlug === product.categorySlug || p.categoryId === product.categoryId)
    )
    .slice(0, 4)
    .map(normalizeProduct);

  return { product, category, related };
}

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qtyState, setQtyState] = useState({ id, quantity: 1 });
  const [addedFeedback, setAddedFeedback] = useState(false);
  const feedbackTimerRef = useRef(null);

  const quantity = qtyState.id === id ? qtyState.quantity : 1;

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);

      if (!isSupabaseConfigured || !supabase) {
        const mockData = getMockProductAndRelated(id);
        if (isMounted) {
          setProduct(mockData.product);
          setCategory(mockData.category);
          setRelatedProducts(mockData.related);
          setLoading(false);
        }
        return;
      }

      try {
        const { data: prodData, error: prodError } = await supabase
          .from('products')
          .select('*, categories(id, name, slug)')
          .eq('id', id)
          .maybeSingle();

        if (!isMounted) return;

        if (prodError || !prodData) {
          const mockData = getMockProductAndRelated(id);
          setProduct(mockData.product);
          setCategory(mockData.category);
          setRelatedProducts(mockData.related);
          setLoading(false);
          return;
        }

        const normalized = normalizeProduct({
          ...prodData,
          categorySlug: prodData.categories?.slug ?? null,
        });
        setProduct(normalized);
        setCategory(prodData.categories || findMockCategory(normalized));

        if (prodData.category_id) {
          const { data: relData } = await supabase
            .from('products')
            .select('*')
            .eq('category_id', prodData.category_id)
            .eq('in_stock', true)
            .neq('id', prodData.id)
            .limit(4);

          if (isMounted) {
            setRelatedProducts((relData || []).map(normalizeProduct));
          }
        } else {
          setRelatedProducts([]);
        }
      } catch {
        if (isMounted) {
          const mockData = getMockProductAndRelated(id);
          setProduct(mockData.product);
          setCategory(mockData.category);
          setRelatedProducts(mockData.related);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (loading) {
      document.title = 'Loading Product | Malva Sweets & Bakers';
    } else if (product) {
      document.title = `${product.name} | Malva Sweets & Bakers`;
    } else {
      document.title = 'Product Not Found | Malva Sweets & Bakers';
    }
  }, [loading, product]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAddedFeedback(true);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setAddedFeedback(false);
    }, 1500);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <section className="page-shell">
        <div className="container">
          <div className="product-detail-loading" aria-busy="true">
            <output>Loading product details...</output>
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="page-shell">
        <div className="container product-detail-not-found">
          <h1>Product not found</h1>
          <p>This bakery item may have been removed or is currently unavailable.</p>
          <Link to="/menu" className="btn-primary">
            Browse Full Menu
          </Link>
        </div>
      </section>
    );
  }

  const categorySlug = category?.slug || product.categorySlug || category?.id;
  const categoryName = category?.name || 'Bakery Menu';

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/menu">Menu</Link>
            </li>
            {categorySlug && (
              <li>
                <Link to={`/category/${categorySlug}`}>{categoryName}</Link>
              </li>
            )}
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="product-detail-layout animate-fade-in">
          <div className="product-detail-media">
            <img src={product.image} alt={product.name} />
            {product.is_featured && (
              <span className="product-detail-badge">Signature</span>
            )}
          </div>

          <div className="product-detail-info">
            {categorySlug ? (
              <Link to={`/category/${categorySlug}`} className="product-detail-category">
                {categoryName}
              </Link>
            ) : (
              <span className="product-detail-category">{categoryName}</span>
            )}

            <h1 className="product-detail-title">{product.name}</h1>
            <p className="product-detail-price">{product.price}</p>

            <p className="product-detail-desc">
              {product.description ||
                'Freshly prepared daily in our kitchen with pure butter, fine ingredients, and traditional recipes.'}
            </p>

            <div className="product-detail-meta">
              <span>
                <strong>Portion:</strong> {product.unit || 'piece'}
              </span>
              <span>
                <strong>Availability:</strong>{' '}
                {product.in_stock !== false ? 'Fresh & In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="product-detail-purchase">
              <div className="product-detail-qty-row">
                <span className="product-detail-qty-label" aria-hidden="true">
                  Quantity
                </span>
                <fieldset className="product-detail-stepper">
                  <legend className="visually-hidden">Quantity</legend>
                  <button
                    type="button"
                    onClick={() =>
                      setQtyState((prev) => ({
                        id,
                        quantity: Math.max(1, (prev.id === id ? prev.quantity : 1) - 1),
                      }))
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQtyState((prev) => ({
                        id,
                        quantity: (prev.id === id ? prev.quantity : 1) + 1,
                      }))
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </fieldset>
              </div>

              <div className="product-detail-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAddToCart}
                >
                  {addedFeedback ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="product-detail-related" aria-labelledby="related-heading">
            <h2 id="related-heading" className="product-detail-related-title">
              More from {categoryName}
            </h2>
            <ul className="products-grid">
              {relatedProducts.map((item) => (
                <li key={item.id}>
                  <ProductCard product={item} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
};

export default ProductDetailPage;
