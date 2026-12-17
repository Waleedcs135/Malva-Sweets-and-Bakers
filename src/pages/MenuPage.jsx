import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesList, allProducts } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from '../components/ProductCard';
import './MenuPage.css';

const fallbackProducts = allProducts
  .filter((p) => p.in_stock !== false)
  .map(normalizeProduct);

const MenuPage = () => {
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? [] : categoriesList
  );
  const [products, setProducts] = useState(() =>
    isSupabaseConfigured ? [] : fallbackProducts
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    document.title = 'Full Menu | Malva Sweets & Bakers';
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isMounted = true;

    async function loadMenu() {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          supabase
            .from('categories')
            .select('id, name, slug, sort_order, is_active')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase
            .from('products')
            .select('*, categories(id, slug, name)')
            .eq('in_stock', true)
            .order('created_at', { ascending: false }),
        ]);

        if (!isMounted) return;

        if (!catsRes.error && catsRes.data && catsRes.data.length > 0) {
          setCategories(catsRes.data);
        } else {
          setCategories(categoriesList);
        }

        if (!prodsRes.error && prodsRes.data && prodsRes.data.length > 0) {
          setProducts(
            prodsRes.data.map((row) =>
              normalizeProduct({
                ...row,
                categorySlug: row.categories?.slug ?? row.categorySlug ?? null,
              })
            )
          );
        } else {
          setProducts(fallbackProducts);
        }
      } catch {
        if (isMounted) {
          setCategories(categoriesList);
          setProducts(fallbackProducts);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        product.categoryId === selectedCategory ||
        product.categorySlug === selectedCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        (product.description || '').toLowerCase().includes(query)
      );
    });

    const sorted = [...matched];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.numericPrice - b.numericPrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.numericPrice - a.numericPrice);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const hasActiveFilters = selectedCategory !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section className="page-shell">
      <div className="container">
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Menu</li>
          </ol>
        </nav>

        <header className="page-header">
          <p className="page-eyebrow">Fresh Daily</p>
          <h1 className="page-title">Our Menu</h1>
          <p className="page-lead">
            Explore our complete selection of handcrafted cakes, traditional Pakistani sweets, crisp bakery cookies, and savory favorites.
          </p>
        </header>

        <search className="menu-controls">
          <div className="menu-controls-top">
            <div className="menu-control-field">
              <label htmlFor="menu-search">Search Menu</label>
              <input
                id="menu-search"
                type="search"
                enterKeyHint="search"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Search cakes, mithai, biscuits, pizzas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="menu-control-field">
              <label htmlFor="menu-sort">Sort By</label>
              <select
                id="menu-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <fieldset className="menu-filter-pills">
            <legend className="visually-hidden">Filter by category</legend>
            <button
              type="button"
              className="menu-filter-pill"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
            >
              All
            </button>
            {categories.map((cat) => {
              const key = cat.slug || cat.id;
              const active = selectedCategory === cat.id || selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="menu-filter-pill"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(key)}
                >
                  {cat.name}
                </button>
              );
            })}
          </fieldset>
        </search>

        <div className="menu-results-bar">
          <output className="menu-results-count">
            {loading
              ? 'Loading menu...'
              : `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? 'item' : 'items'}`}
          </output>
          {hasActiveFilters && (
            <button type="button" className="menu-reset-btn" onClick={resetFilters}>
              Reset Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="menu-loading" aria-busy="true">
            <output>Loading fresh bakery creations...</output>
          </div>
        ) : filteredProducts.length > 0 ? (
          <ul className="products-grid animate-fade-in">
            {filteredProducts.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="menu-empty-state">
            <p>No menu items match your current search or category filter.</p>
            <button type="button" className="btn-outline" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default MenuPage;
