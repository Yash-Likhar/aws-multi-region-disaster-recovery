
import { useEffect, useMemo, useState } from 'react';
import {
  getProducts,
  getCategories,
} from '../services/productService.js';
import ProductCard from '../components/products/ProductCard';
import { toast } from '../services/toastService.js';

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setLoadFailed(false);

        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        const message = err.message || 'Unable to load products.';
        setLoadFailed(true);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [retry]);

  // Fetch categories from database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);

        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Unable to load categories:', err);
        toast.error(err.message || 'Unable to load categories.');
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, [retry]);

  // Category icons (display only)
  const categoryIcons = {
    laptops: '💻',
    smartphones: '📱',
    headphones: '🎧',
    accessories: '⌨️',
    tablets: '📲',
    cameras: '📷',
    gaming: '🎮',
    monitors: '🖥️',
  };

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') {
      return products;
    }

    return products.filter(
      (product) =>
        (product.category_name || product.category)?.toLowerCase() ===
        selectedCategory.toLowerCase()
    );
  }, [products, selectedCategory]);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);

    document.getElementById('featured-products')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  return (
    <div className="bg-slate-50">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 px-6 py-24 text-white md:px-12">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-orange-600/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-orange-500/10 px-4 py-2 text-sm font-semibold tracking-wider text-orange-400">
              WELCOME TO TECHSTORE
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Technology That
              <span className="text-orange-500"> Moves You Forward.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              Discover the latest technology products. Find the right
              technology for your everyday life.
            </p>

            <button
              onClick={() => handleCategoryClick('All')}
              className="mt-8 rounded-lg bg-orange-600 px-8 py-3 font-semibold text-white transition hover:bg-orange-700"
            >
              Shop Now →
            </button>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 border-t border-slate-700 pt-8">
            <div>
              <p className="text-2xl font-bold text-orange-500">Quality</p>
              <p className="mt-1 text-sm text-slate-400">Products</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-orange-500">Value</p>
              <p className="mt-1 text-sm text-slate-400">For Money</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-orange-500">Tech</p>
              <p className="mt-1 text-sm text-slate-400">For Everyone</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-8">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-wider text-orange-600">
            Explore our collection
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Shop by Category
          </h2>

          <p className="mt-2 text-gray-500">
            Find the technology you need, all in one place.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {categoriesLoading ? (
            <p className="col-span-full text-gray-500">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <p className="col-span-full text-gray-500">
              No categories available.
            </p>
          ) : (
            categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.name)}
                className={`rounded-xl border p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                  selectedCategory === category.name
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-100 bg-white'
                }`}
              >
                <span className="text-4xl">
                  {categoryIcons[category.name.toLowerCase()] || '📦'}
                </span>

                <h3 className="mt-4 font-bold text-slate-800">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {category.description || 'Explore our collection'}
                </p>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Featured Products Section */}
      <section
        id="featured-products"
        className="mx-auto max-w-7xl px-6 py-16 md:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold uppercase tracking-wider text-orange-600">
              Our collection
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {selectedCategory === 'All'
                ? 'Featured Products'
                : selectedCategory}
            </h2>

            <p className="mt-2 text-gray-500">
              Explore our latest technology products.
            </p>
          </div>

          {!loading && !loadFailed && (
            <span className="rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600">
              {filteredProducts.length} Products
            </span>
          )}
        </div>

        {/* Category Filters */}
        {!loading && !loadFailed && (
          <div className="mb-8 flex flex-wrap gap-3">
            {['All', ...categories.map((category) => category.name)].map(
              (category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? 'bg-orange-600 text-white'
                      : 'bg-white text-slate-700 hover:bg-orange-50'
                  }`}
                >
                  {category === 'All' ? 'All Products' : category}
                </button>
              )
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm"
              >
                <div className="h-52 bg-gray-200" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-gray-200" />
                  <div className="h-5 w-3/4 rounded bg-gray-200" />
                  <div className="h-5 w-1/2 rounded bg-gray-200" />
                  <div className="h-10 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && loadFailed && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <button
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-4 rounded-lg bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700"
            >
              Retry loading products
            </button>
          </div>
        )}

        {/* Products */}
        {!loading && !loadFailed && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !loadFailed && filteredProducts.length === 0 && (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              No Products Found
            </h3>

            <p className="mt-2 text-gray-500">
              No products are currently available in this category.
            </p>

            <button
              onClick={() => setSelectedCategory('All')}
              className="mt-5 rounded-lg bg-orange-600 px-6 py-2 font-semibold text-white hover:bg-orange-700"
            >
              View All Products
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
