import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { slugify } from '../../utils/formatters';
import { uploadProductImage } from '../../utils/uploadWebpImage';
import './AdminShared.css';
import './AdminCategories.css';

const EMPTY_FORM = {
  name: '',
  slug: '',
  sort_order: '0',
  image_url: '',
  is_active: true,
};

async function fetchCategories() {
  const { data, error: fetchError } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

  if (fetchError) throw fetchError;
  return data || [];
}

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = 'Categories | Malva Admin';
  }, []);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      setError(err?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const data = await fetchCategories();
        if (!isMounted) return;
        setCategories(data);
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Failed to load categories.');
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
    if (name === 'slug') {
      setSlugTouched(true);
    }
    setForm((prev) => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      };
      if (name === 'name' && !editingId && !slugTouched) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const publicUrl = await uploadProductImage(file, 'categories');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
      setNotice('Category image converted to WebP and uploaded.');
    } catch (err) {
      setError(err?.message || 'Failed to upload category image.');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setSlugTouched(false);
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
        slug: slugify(form.slug || form.name),
        sort_order: parseInt(form.sort_order, 10) || 0,
        image_url: form.image_url.trim() || null,
        is_active: form.is_active,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editingId);
        if (updateError) throw updateError;
        setNotice('Category updated.');
      } else {
        const { error: insertError } = await supabase.from('categories').insert(payload);
        if (insertError) throw insertError;
        setNotice('Category created.');
      }

      resetForm();
      await refreshCategories();
    } catch (err) {
      setError(err?.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setSlugTouched(true);
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      sort_order: String(category.sort_order ?? 0),
      image_url: category.image_url || '',
      is_active: Boolean(category.is_active),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleActive = async (category) => {
    try {
      const nextVal = !category.is_active;
      const { error: toggleError } = await supabase
        .from('categories')
        .update({ is_active: nextVal })
        .eq('id', category.id);
      if (toggleError) throw toggleError;
      setCategories((prev) =>
        prev.map((c) => (c.id === category.id ? { ...c, is_active: nextVal } : c))
      );
    } catch (err) {
      setError(err?.message || 'Failed to update category status.');
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id);
      if (deleteError) throw deleteError;
      if (editingId === category.id) resetForm();
      setNotice(`Deleted "${category.name}".`);
      await refreshCategories();
    } catch (err) {
      setError(err?.message || 'Failed to delete category.');
    }
  };

  return (
    <section>
      <div className="admin-section-header">
        <h1>Categories</h1>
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
        <h2>{editingId ? 'Edit Category' : 'Add New Category'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="cat-name">Category Name *</label>
              <input
                id="cat-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Traditional Sweets"
                value={form.name}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cat-slug">URL Slug *</label>
              <input
                id="cat-slug"
                name="slug"
                type="text"
                required
                placeholder="e.g. traditional-sweets"
                value={form.slug}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cat-sort">Sort Order</label>
              <input
                id="cat-sort"
                name="sort_order"
                type="number"
                step="1"
                value={form.sort_order}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field">
              <fieldset className="admin-fieldset">
                <legend>Visibility</legend>
                <div className="admin-checkbox-row">
                  <label className="admin-checkbox-label" htmlFor="cat-active">
                    <input
                      id="cat-active"
                      type="checkbox"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleFieldChange}
                    />
                    Active on Storefront
                  </label>
                </div>
              </fieldset>
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="cat-image-file">Category Image (Auto-converted to WebP)</label>
              <div className="admin-image-upload">
                <input
                  id="cat-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && <output>Converting &amp; uploading WebP...</output>}
                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="Category preview"
                    className="admin-image-preview"
                  />
                )}
              </div>
              <label htmlFor="cat-image-url">Or Image URL</label>
              <input
                id="cat-image-url"
                type="text"
                name="image_url"
                placeholder="Or paste existing image URL (/images/...webp)"
                value={form.image_url}
                onChange={handleFieldChange}
              />
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn" disabled={saving || uploading}>
              {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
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

      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable (WCAG 2.1.1)
        tabIndex={0}
        aria-labelledby="categories-table-caption"
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption id="categories-table-caption">
            Storefront Categories ({categories.length})
          </caption>
          <thead>
            <tr>
              <th scope="col">Image</th>
              <th scope="col">Name</th>
              <th scope="col">Slug</th>
              <th scope="col">Sort</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading categories...</td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={6}>No categories found.</td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id}>
                  <td data-label="Image">
                    <img
                      src={cat.image_url || '/images/category-cakes.webp'}
                      alt={cat.name}
                      className="admin-thumb"
                      loading="lazy"
                    />
                  </td>
                  <th data-label="Name" scope="row">
                    {cat.name}
                  </th>
                  <td data-label="Slug">
                    <code className="admin-slug-badge">{cat.slug}</code>
                  </td>
                  <td data-label="Sort">{cat.sort_order}</td>
                  <td data-label="Status">
                    <button
                      type="button"
                      className={`admin-pill ${cat.is_active ? 'on' : 'off'}`}
                      aria-pressed={Boolean(cat.is_active)}
                      onClick={() => handleToggleActive(cat)}
                    >
                      {cat.is_active ? 'Active' : 'Hidden'}
                      <span className="visually-hidden"> for {cat.name}</span>
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() => handleEdit(cat)}
                      >
                        Edit<span className="visually-hidden"> {cat.name}</span>
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => handleDelete(cat)}
                      >
                        Delete<span className="visually-hidden"> {cat.name}</span>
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

export default AdminCategories;
