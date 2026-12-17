import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { formatProductPrice } from '../../utils/formatters';
import { uploadProductImage } from '../../utils/uploadWebpImage';
import './AdminShared.css';
import './AdminProducts.css';

const UNIT_OPTIONS = ['per kg', 'per lb', 'per box', 'piece'];

const EMPTY_FORM = {
  name: '',
  category_id: '',
  price: '',
  unit: 'piece',
  description: '',
  image_url: '',
  in_stock: true,
  is_featured: false,
};

async function fetchProductsAndCategories() {
  const [catsRes, prodsRes] = await Promise.all([
    supabase.from('categories').select('id, name').order('sort_order', { ascending: true }),
    supabase
      .from('products')
      .select('*, categories(name)')
      .order('created_at', { ascending: false }),
  ]);

  if (catsRes.error) throw catsRes.error;
  if (prodsRes.error) throw prodsRes.error;

  return {
    categories: catsRes.data || [],
    products: prodsRes.data || [],
  };
}

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    document.title = 'Products | Malva Admin';
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProductsAndCategories();
      setCategories(data.categories);
      setProducts(data.products);
    } catch (err) {
      setError(err?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const data = await fetchProductsAndCategories();
        if (!isMounted) return;
        setCategories(data.categories);
        setProducts(data.products);
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Failed to load products.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const publicUrl = await uploadProductImage(file, 'products');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
      setNotice('Image converted to WebP and uploaded.');
    } catch (err) {
      setError(err?.message || 'Failed to upload WebP image.');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    try {
      const payload = {
        name: form.name.trim(),
        category_id: form.category_id || null,
        price: Math.max(0, parseInt(form.price, 10) || 0),
        unit: form.unit,
        description: form.description.trim(),
        image_url: form.image_url.trim() || null,
        in_stock: form.in_stock,
        is_featured: form.is_featured,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId);
        if (updateError) throw updateError;
        setNotice('Product updated.');
      } else {
        const { error: insertError } = await supabase.from('products').insert(payload);
        if (insertError) throw insertError;
        setNotice('Product created.');
      }

      resetForm();
      await refreshData();
    } catch (err) {
      setError(err?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      category_id: product.category_id || '',
      price: String(product.price ?? ''),
      unit: product.unit || 'piece',
      description: product.description || '',
      image_url: product.image_url || '',
      in_stock: Boolean(product.in_stock),
      is_featured: Boolean(product.is_featured),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFlag = async (product, field) => {
    try {
      const nextVal = !product[field];
      const { error: toggleError } = await supabase
        .from('products')
        .update({ [field]: nextVal })
        .eq('id', product.id);
      if (toggleError) throw toggleError;
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: nextVal } : p))
      );
    } catch (err) {
      setError(err?.message || 'Failed to update product flag.');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);
      if (deleteError) throw deleteError;
      if (editingId === product.id) resetForm();
      setNotice(`Deleted "${product.name}".`);
      await refreshData();
    } catch (err) {
      setError(err?.message || 'Failed to delete product.');
    }
  };

  const visibleProducts = products.filter((product) => {
    const matchesCat =
      categoryFilter === 'all' || product.category_id === categoryFilter;
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      product.name.toLowerCase().includes(q) ||
      (product.categories?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <section>
      <div className="admin-section-header">
        <h1>Products</h1>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <output className="admin-alert admin-alert-success">
          {notice}
        </output>
      )}

      <div className="admin-card">
        <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="prod-name">Product Name *</label>
              <input
                id="prod-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Chocolate Fudge Cake"
                value={form.name}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="prod-category">Category</label>
              <select
                id="prod-category"
                name="category_id"
                value={form.category_id}
                onChange={handleFieldChange}
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="prod-price">Price (PKR) *</label>
              <input
                id="prod-price"
                name="price"
                type="number"
                min="0"
                step="1"
                required
                placeholder="e.g. 1200"
                value={form.price}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="prod-unit">Unit</label>
              <select
                id="prod-unit"
                name="unit"
                value={form.unit}
                onChange={handleFieldChange}
              >
                {UNIT_OPTIONS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="prod-description">Description</label>
              <textarea
                id="prod-description"
                name="description"
                rows={2}
                placeholder="Short product description..."
                value={form.description}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="prod-image-file">Product Image (Auto-converted to WebP)</label>
              <div className="admin-image-upload">
                <input
                  id="prod-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && <output>Converting &amp; uploading WebP...</output>}
                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="Product preview"
                    className="admin-image-preview"
                  />
                )}
              </div>
              <label htmlFor="prod-image-url">Or Image URL</label>
              <input
                id="prod-image-url"
                type="text"
                name="image_url"
                placeholder="Or paste existing image URL (/images/...webp)"
                value={form.image_url}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field admin-field-full">
              <fieldset className="admin-fieldset">
                <legend>Product Visibility</legend>
                <div className="admin-checkbox-row">
                  <label className="admin-checkbox-label" htmlFor="prod-in-stock">
                    <input
                      id="prod-in-stock"
                      type="checkbox"
                      name="in_stock"
                      checked={form.in_stock}
                      onChange={handleFieldChange}
                    />
                    In Stock
                  </label>

                  <label className="admin-checkbox-label" htmlFor="prod-featured">
                    <input
                      id="prod-featured"
                      type="checkbox"
                      name="is_featured"
                      checked={form.is_featured}
                      onChange={handleFieldChange}
                    />
                    Featured on Home
                  </label>
                </div>
              </fieldset>
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn" disabled={saving || uploading}>
              {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
            </button>
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <search className="admin-products-toolbar">
        <div className="admin-field">
          <label htmlFor="admin-prod-search">Search Products</label>
          <input
            id="admin-prod-search"
            type="search"
            enterKeyHint="search"
            placeholder="Filter by product or category name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="admin-prod-cat-filter">Filter by Category</label>
          <select
            id="admin-prod-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </search>

      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable (WCAG 2.1.1)
        tabIndex={0}
        aria-labelledby="products-table-caption"
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption id="products-table-caption">
            Menu Products ({visibleProducts.length})
          </caption>
          <thead>
            <tr>
              <th scope="col">Image</th>
              <th scope="col">Name</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col">Featured</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7}>Loading products...</td>
              </tr>
            ) : visibleProducts.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  {products.length === 0
                    ? 'No products found. Add your first item above.'
                    : 'No products match the current search or category filter.'}
                </td>
              </tr>
            ) : (
              visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td data-label="Image">
                    <img
                      src={product.image_url || '/images/category-cakes.webp'}
                      alt={product.name}
                      className="admin-thumb"
                      loading="lazy"
                    />
                  </td>
                  <th data-label="Name" scope="row">
                    {product.name}
                  </th>
                  <td data-label="Category">{product.categories?.name || '—'}</td>
                  <td data-label="Price">
                    {formatProductPrice(product.price, product.unit)}
                  </td>
                  <td data-label="Stock">
                    <button
                      type="button"
                      className={`admin-pill ${product.in_stock ? 'on' : 'off'}`}
                      aria-pressed={Boolean(product.in_stock)}
                      onClick={() => handleToggleFlag(product, 'in_stock')}
                    >
                      {product.in_stock ? 'In Stock' : 'Out of Stock'}
                      <span className="visually-hidden"> for {product.name}</span>
                    </button>
                  </td>
                  <td data-label="Featured">
                    <button
                      type="button"
                      className={`admin-pill ${product.is_featured ? 'on' : ''}`}
                      aria-pressed={Boolean(product.is_featured)}
                      onClick={() => handleToggleFlag(product, 'is_featured')}
                    >
                      {product.is_featured ? 'Featured' : 'Standard'}
                      <span className="visually-hidden"> for {product.name}</span>
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() => handleEdit(product)}
                      >
                        Edit<span className="visually-hidden"> {product.name}</span>
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => handleDelete(product)}
                      >
                        Delete<span className="visually-hidden"> {product.name}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
};

export default AdminProducts;
