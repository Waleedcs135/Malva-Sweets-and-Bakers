import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { allProducts } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeProduct } from '../utils/formatters';
import ProductCard from './ProductCard';
import './SearchOverlay.css';

function filterLocalProducts(term) {
  const lower = term.toLowerCase();
  return allProducts
    .filter(
      (product) =>
        product.in_stock !== false &&
        product.name.toLowerCase().includes(lower)
    )
    .map(normalizeProduct);
}

const SearchOverlay = ({ isOpen, onClose }) => {
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (dialogRef.current?.open) {
        dialogRef.current.close();
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      inputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!isOpen || !trimmed) {
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      if (!isSupabaseConfigured || !supabase) {
        if (isMounted) {
          setResults(filterLocalProducts(trimmed));
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .ilike('name', `%${trimmed}%`)
          .eq('in_stock', true)
          .limit(24);

        if (!isMounted) return;

        if (error) {
          setResults(filterLocalProducts(trimmed));
        } else {
          setResults((data || []).map(normalizeProduct));
        }
      } catch {
        if (isMounted) {
          setResults(filterLocalProducts(trimmed));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchTerm, isOpen]);

  const handleDialogClose = () => {
    setSearchTerm('');
    setResults([]);
    setLoading(false);
    onClose();
  };

  const handleSearchChange = (e) => {
    const nextValue = e.target.value;
    setSearchTerm(nextValue);
    if (!nextValue.trim()) {
      setResults([]);
      setLoading(false);
    }
  };

  const trimmedTerm = searchTerm.trim();
  const statusAnnouncement = !trimmedTerm
    ? ''
    : loading
      ? 'Searching menu...'
      : results.length === 0
        ? `No products found for ${trimmedTerm}`
        : `${results.length} ${results.length === 1 ? 'product' : 'products'} found for ${trimmedTerm}`;

  return (
    <dialog
      ref={dialogRef}
      className="search-overlay"
      aria-labelledby="search-dialog-title"
      closedby="any"
      onClose={handleDialogClose}
    >
      <h1 id="search-dialog-title" className="visually-hidden">
        Search Menu
      </h1>

      <search className="search-header container">
        <div className="search-input-wrapper">
          <label htmlFor="site-search-input" className="visually-hidden">
            Search products
          </label>
          <svg
            className="search-icon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            id="site-search-input"
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoFocus
            placeholder="Search for cakes, sweets, biscuits..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        <button
          type="button"
          className="close-search-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close search"
        >
          &times;
        </button>
      </search>

      <div className="search-results container">
        <output className="visually-hidden" aria-live="polite">
          {statusAnnouncement}
        </output>

        {loading && <p className="no-results">Searching...</p>}

        {!loading && trimmedTerm !== '' && results.length === 0 && (
          <p className="no-results">No products found for &ldquo;{trimmedTerm}&rdquo;</p>
        )}

        {!loading && results.length > 0 && (
          <ul className="products-grid">
            {results.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
};

export default SearchOverlay;
