const UNIT_LABELS = {
  'per kg': '/ kg',
  'per lb': '/ lb',
  'per box': '/ box',
  piece: '',
};

/**
 * Parse a numeric or formatted PKR price string ("Rs. 1,200 / kg") into an integer.
 */
export function parsePrice(price) {
  if (typeof price === 'number' && Number.isFinite(price)) {
    return Math.max(0, Math.round(price));
  }
  if (typeof price !== 'string') return 0;
  const match = price.match(/[\d,]+/);
  if (!match) return 0;
  return parseInt(match[0].replace(/,/g, ''), 10) || 0;
}

/**
 * Format an integer amount as Pakistani Rupees (e.g., "Rs. 1,200").
 */
export function formatPKR(amount) {
  const num = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return `Rs. ${num.toLocaleString('en-PK')}`;
}

/**
 * Format a product price with its unit suffix when price is numeric.
 */
export function formatProductPrice(price, unit = 'piece') {
  if (typeof price === 'string' && price.trim() !== '') {
    return price;
  }
  const base = formatPKR(parsePrice(price));
  const suffix = UNIT_LABELS[unit] || '';
  return suffix ? `${base} ${suffix}` : base;
}

/**
 * Normalize a product record from either Supabase or mockData into a uniform UI object.
 */
export function normalizeProduct(raw) {
  if (!raw) return null;
  const numericPrice = raw.numericPrice ?? parsePrice(raw.price);
  const unit = raw.unit || 'piece';
  return {
    id: raw.id,
    categoryId: raw.category_id ?? raw.categoryId ?? null,
    categorySlug: raw.categorySlug ?? null,
    name: raw.name,
    numericPrice,
    unit,
    price: formatProductPrice(raw.price ?? numericPrice, unit),
    description: raw.description || '',
    image: raw.image_url || raw.image || '/images/category-cakes.webp',
    in_stock: raw.in_stock ?? true,
    is_featured: raw.is_featured ?? false,
  };
}

/**
 * Convert a category name into a URL-safe kebab-case slug.
 */
export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
