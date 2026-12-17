import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoriesList, giftingCategories, allProducts } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from '../components/ProductCard';
import './CategoryPage.css';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getMockCategoryAndProducts(slugOrId) {
  const categoryInfo =
    categoriesList.find((c) => c.slug === slugOrId || c.id === slugOrId) ||
    giftingCategories.find((c) => c.slug === slugOrId || c.id === slugOrId) ||
    null;

  if (!categoryInfo) {
    return { categoryInfo: null, products: [] };
  }

  const products = allProducts
    .filter(
      (p) =>
        (p.categorySlug === categoryInfo.slug || p.categoryId === categoryInfo.id) &&
        p.in_stock !== false
    )
    .map(normalizeProduct);

  return { categoryInfo, products };
}

const CategoryPage = () => {
  const { slug } = useParams();
  const [categoryInfo, setCategoryInfo] = useState(null);
  const [activeProducts, setActiveProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCategory() {
      setLoading(true);

      if (!isSupabaseConfigured || !supabase) {
        const mockResult = getMockCategoryAndProducts(slug);
        if (isMounted) {
          setCategoryInfo(mockResult.categoryInfo);
          setActiveProducts(mockResult.products);
          setLoading(false);
        }
        return;
      }

      try {
        let catQuery = supabase.from('categories').select('*');
        if (UUID_REGEX.test(slug || '')) {
          catQuery = catQuery.eq('id', slug);
        } else {
          catQuery = catQuery.eq('slug', slug);
        }

        const { data: catData, error: catError } = await catQuery.maybeSingle();

        if (!isMounted) return;

        if (catError || !catData) {
          const mockResult = getMockCategoryAndProducts(slug);
          setCategoryInfo(mockResult.categoryInfo);
          setActiveProducts(mockResult.products);
          setLoading(false);
          return;
        }

        setCategoryInfo(catData);

        const { data: prodData, error: prodError } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', catData.id)
          .eq('in_stock', true)
          .order('created_at', { ascending: false });

        if (!isMounted) return;

        if (prodError) {
          const mockResult = getMockCategoryAndProducts(slug);
          setActiveProducts(mockResult.products);
        } else {
          setActiveProducts((prodData || []).map(normalizeProduct));
        }
      } catch {
        if (isMounted) {
          const mockResult = getMockCategoryAndProducts(slug);
          setCategoryInfo(mockResult.categoryInfo);
          setActiveProducts(mockResult.products);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (loading) {
      document.title = 'Loading Category | Malva Sweets & Bakers';
    } else if (categoryInfo) {
      document.title = `${categoryInfo.name} | Malva Sweets & Bakers`;
    } else {
      document.title = 'Category Not Found | Malva Sweets & Bakers';
    }
  }, [loading, categoryInfo]);

  if (loading) {
    return (
      <section className="page-shell">
        <div className="container">
          <div className="category-loading" aria-busy="true">
            <output>Loading menu items...</output>
          </div>
        </div>
      </section>
    );
  }

  if (!categoryInfo) {
    return (
      <section className="page-shell">
        <div className="container category-not-found">
          <h1>Category not found</h1>
          <p>The category you are looking for is unavailable or may have been moved.</p>
          <Link to="/menu" className="btn-primary">
            Browse Full Menu
          </Link>
        </div>
      </section>
    );
  }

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
            <li aria-current="page">{categoryInfo.name}</li>
          </ol>
        </nav>

        <header className="category-header-banner animate-fade-in">
          <Link to="/menu" className="category-back-link">
            &larr; All Menu Categories
          </Link>
          <h1 className="page-title">{categoryInfo.name}</h1>
          <p className="category-item-count">
            {activeProducts.length} {activeProducts.length === 1 ? 'creation' : 'creations'} available
          </p>
        </header>

        {activeProducts.length > 0 ? (
          <ul className="products-grid animate-fade-in">
            {activeProducts.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="category-empty">
            <p>No items currently available in this category.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryPage;
