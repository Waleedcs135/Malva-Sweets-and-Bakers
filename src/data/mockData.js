export const categoriesList = [
  { id: 'cat1', slug: 'cakes', name: 'Cakes', image: '/images/category-cakes.webp', sort_order: 1, is_active: true },
  { id: 'cat2', slug: 'biscuits-cookies', name: 'Biscuits & Cookies', image: '/images/category-cookies.webp', sort_order: 2, is_active: true },
  { id: 'cat3', slug: 'pastries', name: 'Pastries', image: '/images/category-pastries.webp', sort_order: 3, is_active: true },
  { id: 'cat4', slug: 'traditional-sweets', name: 'Traditional Sweets', image: '/images/category-sweets.webp', sort_order: 4, is_active: true },
  { id: 'cat5', slug: 'breads-buns', name: 'Breads & Buns', image: '/images/category-bread.webp', sort_order: 5, is_active: true },
  { id: 'cat6', slug: 'pizzas', name: 'Pizzas', image: '/images/category-pizza.webp', sort_order: 6, is_active: true },
  { id: 'cat7', slug: 'fast-food', name: 'Fast Food', image: '/images/category-burgers.webp', sort_order: 7, is_active: true },
  { id: 'cat8', slug: 'donuts', name: 'Donuts', image: '/images/category-donuts.webp', sort_order: 8, is_active: true },
];

export const giftingCategories = [
  { id: 'gift1', slug: 'baskets', name: 'Baskets', image: '/images/category-sweets.webp' },
  { id: 'gift2', slug: 'premium-biscuits', name: 'Premium Biscuits', image: '/images/category-cookies.webp' },
  { id: 'gift3', slug: 'special-cakes', name: 'Special Cakes', image: '/images/category-cakes.webp' },
];

export const allProducts = [
  // Cakes
  { id: 'c1', categoryId: 'cat1', categorySlug: 'cakes', name: 'Fresh Cream Cake', price: 1200, unit: 'per lb', description: 'Light vanilla sponge layered with fresh whipped cream.', image: '/images/category-cakes.webp', in_stock: true, is_featured: false },
  { id: 'c2', categoryId: 'cat1', categorySlug: 'cakes', name: 'Pineapple Cake', price: 1400, unit: 'per lb', description: 'Classic cream sponge topped with sweet pineapple chunks.', image: '/images/category-cakes.webp', in_stock: true, is_featured: false },
  { id: 'c3', categoryId: 'cat1', categorySlug: 'cakes', name: 'Chocolate Fudge Cake', price: 1500, unit: 'per lb', description: 'Made with premium Belgian chocolate and layered with our signature fudge frosting.', image: '/images/featured-chocolate-cake.webp', in_stock: true, is_featured: true },
  { id: 'c4', categoryId: 'cat1', categorySlug: 'cakes', name: 'Dry Cake', price: 800, unit: 'piece', description: 'Rich butter tea cake baked golden brown for afternoon tea.', image: '/images/category-cakes.webp', in_stock: true, is_featured: false },

  // Biscuits & Cookies
  { id: 'b1', categoryId: 'cat2', categorySlug: 'biscuits-cookies', name: 'Chocolate Chip Cookies', price: 600, unit: 'per kg', description: 'Crisp golden cookies loaded with rich chocolate chips.', image: '/images/category-cookies.webp', in_stock: true, is_featured: false },
  { id: 'b2', categoryId: 'cat2', categorySlug: 'biscuits-cookies', name: 'Butter Cookies', price: 600, unit: 'per kg', description: 'Melt-in-mouth pure butter bakery cookies.', image: '/images/category-cookies.webp', in_stock: true, is_featured: false },
  { id: 'b3', categoryId: 'cat2', categorySlug: 'biscuits-cookies', name: 'Zeera Biscuits', price: 500, unit: 'per kg', description: 'Savory roasted cumin biscuits baked to perfection.', image: '/images/category-cookies.webp', in_stock: true, is_featured: false },

  // Pastries
  { id: 'p1', categoryId: 'cat3', categorySlug: 'pastries', name: 'Chocolate Pastry', price: 150, unit: 'piece', description: 'Single-serve rich chocolate fudge layered pastry.', image: '/images/category-pastries.webp', in_stock: true, is_featured: false },
  { id: 'p2', categoryId: 'cat3', categorySlug: 'pastries', name: 'Pineapple Pastry', price: 150, unit: 'piece', description: 'Soft sponge slice with fresh cream and pineapple.', image: '/images/category-pastries.webp', in_stock: true, is_featured: false },
  { id: 'p3', categoryId: 'cat3', categorySlug: 'pastries', name: 'Cream Roll', price: 100, unit: 'piece', description: 'Flaky puff pastry horn filled with sweet vanilla cream.', image: '/images/category-pastries.webp', in_stock: true, is_featured: false },

  // Traditional Sweets
  { id: 's1', categoryId: 'cat4', categorySlug: 'traditional-sweets', name: 'Mix Mithai', price: 1000, unit: 'per kg', description: 'Assorted handcrafted traditional Pakistani mithai box.', image: '/images/category-sweets.webp', in_stock: true, is_featured: true },
  { id: 's2', categoryId: 'cat4', categorySlug: 'traditional-sweets', name: 'Gulab Jamun', price: 900, unit: 'per kg', description: 'Warm khoya dumplings soaked in rose and cardamom syrup.', image: '/images/category-sweets.webp', in_stock: true, is_featured: false },
  { id: 's3', categoryId: 'cat4', categorySlug: 'traditional-sweets', name: 'Barfi', price: 1100, unit: 'per kg', description: 'Creamy slow-simmered milk fudge garnished with pistachios.', image: '/images/category-sweets.webp', in_stock: true, is_featured: false },
  { id: 's4', categoryId: 'cat4', categorySlug: 'traditional-sweets', name: 'Cham Cham', price: 1000, unit: 'per kg', description: 'Delicate sweet chenna rolls coated with coconut.', image: '/images/category-sweets.webp', in_stock: true, is_featured: false },
  { id: 's5', categoryId: 'cat4', categorySlug: 'traditional-sweets', name: 'Sohan Halwa', price: 1200, unit: 'per kg', description: 'Traditional caramelized halwa studded with almonds and walnuts.', image: '/images/category-sweets.webp', in_stock: true, is_featured: false },

  // Breads & Buns
  { id: 'br1', categoryId: 'cat5', categorySlug: 'breads-buns', name: 'White Bread', price: 120, unit: 'piece', description: 'Soft daily-baked family sandwich loaf.', image: '/images/category-bread.webp', in_stock: true, is_featured: false },
  { id: 'br2', categoryId: 'cat5', categorySlug: 'breads-buns', name: 'Bran Bread', price: 150, unit: 'piece', description: 'Wholesome high-fiber wheat bran loaf.', image: '/images/category-bread.webp', in_stock: true, is_featured: false },
  { id: 'br3', categoryId: 'cat5', categorySlug: 'breads-buns', name: 'Cake Rusk', price: 700, unit: 'per kg', description: 'Twice-baked crispy golden tea rusks.', image: '/images/category-rusks.webp', in_stock: true, is_featured: false },

  // Pizzas
  { id: 'pz1', categoryId: 'cat6', categorySlug: 'pizzas', name: 'Chicken Tikka Pizza', price: 1100, unit: 'piece', description: 'Spiced chicken tikka, onions, and mozzarella on fresh crust.', image: '/images/category-pizza.webp', in_stock: true, is_featured: false },
  { id: 'pz2', categoryId: 'cat6', categorySlug: 'pizzas', name: 'Fajita Pizza', price: 1100, unit: 'piece', description: 'Smoky fajita chicken with bell peppers and cheese.', image: '/images/category-pizza.webp', in_stock: true, is_featured: false },
  { id: 'pz3', categoryId: 'cat6', categorySlug: 'pizzas', name: 'Malai Boti Pizza', price: 1200, unit: 'piece', description: 'Creamy malai boti topping with herbs and melted cheese.', image: '/images/category-pizza.webp', in_stock: true, is_featured: false },

  // Fast Food
  { id: 'f1', categoryId: 'cat7', categorySlug: 'fast-food', name: 'Zinger Burger', price: 450, unit: 'piece', description: 'Crispy spiced chicken fillet with lettuce and mayo.', image: '/images/category-burgers.webp', in_stock: true, is_featured: false },
  { id: 'f2', categoryId: 'cat7', categorySlug: 'fast-food', name: 'Chapli Burger', price: 400, unit: 'piece', description: 'Savory spiced chapli patty in a toasted sesame bun.', image: '/images/category-burgers.webp', in_stock: true, is_featured: false },
  { id: 'f3', categoryId: 'cat7', categorySlug: 'fast-food', name: 'Crispy Samosa', price: 50, unit: 'piece', description: 'Flaky golden pastry filled with spiced potatoes.', image: '/images/category-burgers.webp', in_stock: true, is_featured: false },
  { id: 'f4', categoryId: 'cat7', categorySlug: 'fast-food', name: 'Chicken Sandwich', price: 250, unit: 'piece', description: 'Creamy shredded chicken club sandwich.', image: '/images/category-bread.webp', in_stock: true, is_featured: false },

  // Donuts
  { id: 'd1', categoryId: 'cat8', categorySlug: 'donuts', name: 'Chocolate Donut', price: 180, unit: 'piece', description: 'Fluffy glazed ring donut dipped in dark chocolate.', image: '/images/category-donuts.webp', in_stock: true, is_featured: false },
  { id: 'd2', categoryId: 'cat8', categorySlug: 'donuts', name: 'Strawberry Donut', price: 180, unit: 'piece', description: 'Soft glazed donut topped with strawberry icing.', image: '/images/category-donuts.webp', in_stock: true, is_featured: false },

  // Gifting - Baskets
  { id: 'g1', categoryId: 'gift1', categorySlug: 'baskets', name: 'Premium Sweets Basket', price: 4500, unit: 'per box', description: 'Curated festive gift basket of signature sweets and dry fruits.', image: '/images/category-sweets.webp', in_stock: true, is_featured: false },
  { id: 'g2', categoryId: 'gift1', categorySlug: 'baskets', name: 'Mixed Bakery Basket', price: 3500, unit: 'per box', description: 'Assorted tea cakes, cookies, and rusks gift hamper.', image: '/images/category-bread.webp', in_stock: true, is_featured: false },

  // Gifting - Biscuits
  { id: 'g3', categoryId: 'gift2', categorySlug: 'premium-biscuits', name: 'Assorted Cookies Tin', price: 1500, unit: 'per box', description: 'Elegant gift tin of handmade butter and chocolate cookies.', image: '/images/category-cookies.webp', in_stock: true, is_featured: false },
  { id: 'g4', categoryId: 'gift2', categorySlug: 'premium-biscuits', name: 'Royal Butter Cookies Box', price: 1800, unit: 'per box', description: 'Signature pure butter cookies packed for gifting.', image: '/images/category-cookies.webp', in_stock: true, is_featured: false },

  // Gifting - Cakes
  { id: 'g5', categoryId: 'gift3', categorySlug: 'special-cakes', name: 'Celebration Chocolate Cake', price: 2500, unit: 'per box', description: 'Two-pound decadent celebration chocolate fudge cake.', image: '/images/featured-chocolate-cake.webp', in_stock: true, is_featured: false },
  { id: 'g6', categoryId: 'gift3', categorySlug: 'special-cakes', name: 'Anniversary Pineapple Cake', price: 2200, unit: 'per box', description: 'Custom fresh cream pineapple celebration cake.', image: '/images/category-cakes.webp', in_stock: true, is_featured: false },
];
