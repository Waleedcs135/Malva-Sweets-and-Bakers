import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesList } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import './Categories.css';

const Categories = () => {
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? [] : categoriesList
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isMounted = true;

    async function fetchCategories() {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('id, name, slug, image_url, sort_order, is_active')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (!isMounted) return;

        if (error || !data || data.length === 0) {
          setCategories(categoriesList);
        } else {
          setCategories(data);
        }
      } catch {
        if (isMounted) {
          setCategories(categoriesList);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="section premium-categories" id="menu">
      <div className="container">
        <h2 className="section-title">Categories</h2>
        {loading ? (
          <>
            <output className="visually-hidden">Loading categories...</output>
            <ul className="masonry-grid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, idx) => (
                <li className="category-tile category-tile-skeleton" aria-hidden="true" key={idx} />
              ))}
            </ul>
          </>
        ) : (
          <ul className="masonry-grid">
            {categories.map((cat) => (
              <li className="category-tile-item" key={cat.id}>
                <Link
                  to={`/category/${cat.slug || cat.id}`}
                  className="category-tile animate-fade-in"
                >
                  <img
                    src={cat.image_url || cat.image || '/images/category-cakes.webp'}
                    alt=""
                    className="category-tile-img"
                    loading="lazy"
                  />
                  <div className="category-tile-content">
                    <h3>{cat.name}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default Categories;
