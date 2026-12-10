import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All',
  'Smartphones',
  'Electronics',
  'Fashion',
  'Home',
  'Books',
  'Accessories',
  'General',
];

const REGIONS = [
  'All',
  'India & Asia',
  'North America',
  'European Union',
  'South Africa',
  'Latin America',
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80';

const getStockBadge = (stock) => {
  const qty = Number(stock ?? 0);
  if (qty <= 0) {
    return {
      label: 'Out of Stock',
      dot: 'bg-rose-500',
      className: 'bg-rose-50/95 text-rose-800 border-rose-200',
    };
  }
  if (qty <= 5) {
    return {
      label: `Low Stock · ${qty} left`,
      dot: 'bg-amber-500',
      className: 'bg-amber-50/95 text-amber-900 border-amber-200',
    };
  }
  return {
    label: `In Stock · ${qty}`,
    dot: 'bg-emerald-500',
    className: 'bg-emerald-50/95 text-emerald-800 border-emerald-200',
  };
};

const Home = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (selectedCategory && selectedCategory !== 'All') {
          params.set('category', selectedCategory);
        }
        if (selectedRegion && selectedRegion !== 'All') {
          params.set('region', selectedRegion);
        }
        if (sortBy) params.set('sort', sortBy);

        const queryStr = params.toString();
        const url = queryStr ? `/products?${queryStr}` : '/products';
        const { data } = await axiosClient.get(url);

        if (active) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load products.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory, selectedRegion, sortBy]);

  const metrics = useMemo(() => {
    const inStock = products.filter((p) => Number(p.stock) > 0).length;
    const activeRegions = new Set(products.map((p) => p.region).filter(Boolean)).size;
    return {
      total: products.length,
      inStock,
      activeRegions,
    };
  }, [products]);

  const spotlightProduct = products[0] || null;
  const hasActiveFilters =
    Boolean(debouncedSearch) || selectedCategory !== 'All' || selectedRegion !== 'All';

  return (
    <div className="pb-16">
      {/* Dark Architectural Hero Banner */}
      <section className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-300">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              Global Brand &amp; Live Inventory Engine
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Modern commerce built on{' '}
              <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-amber-200 bg-clip-text text-transparent">
                verified stock clarity.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Featuring top-selling Indian &amp; Asian innovations alongside global brands from
              North America, the European Union, South Africa, and Latin America.
            </p>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Listed SKUs
                </span>
                <span className="mt-1 block text-xl font-bold text-white tabular-nums">
                  {loading ? '—' : metrics.total}
                </span>
              </div>
              <div className="border-x border-slate-800 px-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Ready to Ship
                </span>
                <span className="mt-1 block text-xl font-bold text-teal-300 tabular-nums">
                  {loading ? '—' : metrics.inStock}
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Global Regions
                </span>
                <span className="mt-1 block text-xl font-bold text-amber-300 tabular-nums">
                  {loading ? '—' : metrics.activeRegions}
                </span>
              </div>
            </div>
          </div>

          {/* Right Top-Selling Spotlight Card */}
          <div className="lg:col-span-5">
            {spotlightProduct ? (
              <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
                <div className="relative h-56 w-full overflow-hidden bg-slate-800">
                  <img
                    src={spotlightProduct.image || FALLBACK_IMAGE}
                    alt={spotlightProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                    Top Selling · {spotlightProduct.region || 'India & Asia'}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold uppercase tracking-wider text-teal-300">
                      {spotlightProduct.brand || spotlightProduct.category}
                    </span>
                    <span className="tabular-nums">{spotlightProduct.stock} in stock</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-white">
                    {spotlightProduct.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {spotlightProduct.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                    <span className="text-xl font-extrabold text-white tabular-nums">
                      ₹{Number(spotlightProduct.price).toLocaleString('en-IN')}
                    </span>
                    <Link
                      to={`/products/${spotlightProduct._id}`}
                      className="rounded-xl bg-teal-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-300"
                    >
                      Inspect Item &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-7">
                <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                  Catalog Ready for Launch
                </span>
                <h2 className="mt-3 text-xl font-bold text-white">
                  No matching items in this filter
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Clear your active filters or sign in to the Admin Console to manage products.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={isAdmin ? '/admin/dashboard' : '/admin/login'}
                    className="rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-300"
                  >
                    {isAdmin ? 'Open Admin Console' : 'Sign In as Admin'}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Catalog Controls & Grid */}
      <div id="catalog-grid" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <label htmlFor="catalog-search" className="sr-only">
                Search products
              </label>
              <input
                id="catalog-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by brand (Lava, Apple, CMF, boAt, Noise), model, or region..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md bg-stone-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-stone-300"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-600 focus:bg-white"
              >
                <option value="newest">Sort: Top &amp; Latest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Alphabetical: A–Z</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:items-center">
            <span className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Category
            </span>
            <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-slate-950 text-white shadow-xs'
                        : 'bg-stone-100 text-slate-600 hover:bg-stone-200 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Region / Origin Filter Pills */}
          <div className="mt-3 flex flex-col gap-2 border-t border-stone-100 pt-3 sm:flex-row sm:items-center">
            <span className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Region
            </span>
            <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
              {REGIONS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'border border-stone-200 bg-white text-slate-600 hover:border-teal-600/40 hover:text-teal-800'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                    setSelectedCategory('All');
                    setSelectedRegion('All');
                  }}
                  className="cursor-pointer text-xs font-semibold text-rose-600 hover:underline"
                >
                  Reset
                </button>
              )}
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {loading ? 'Syncing...' : `${products.length} items`}
              </span>
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white p-4"
              >
                <div className="h-52 w-full rounded-xl bg-stone-200" />
                <div className="mt-4 h-4 w-24 rounded bg-stone-200" />
                <div className="mt-2 h-5 w-3/4 rounded bg-stone-200" />
                <div className="mt-2 h-4 w-full rounded bg-stone-200" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-7 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-bold text-slate-900">No products match this combination</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Try switching Category or Region back to All to see all global brands.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setSelectedCategory('All');
                setSelectedRegion('All');
              }}
              className="mt-4 cursor-pointer rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => {
              const badge = getStockBadge(product.stock);
              const isTopSelling = index < 3 && !hasActiveFilters && sortBy === 'newest';
              return (
                <article
                  key={product._id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-teal-600/40 hover:shadow-lg"
                >
                  <div>
                    <div className="relative h-56 w-full overflow-hidden bg-stone-100">
                      <img
                        src={product.image || FALLBACK_IMAGE}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs ${badge.className}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                      {isTopSelling && (
                        <span className="absolute right-3.5 top-3.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                          Top Selling
                        </span>
                      )}
                      {product.region && (
                        <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                          {product.region}
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="truncate text-teal-700">
                          {product.brand || product.category}
                        </span>
                        <span className="shrink-0 rounded-md bg-stone-100 px-2 py-0.5 text-[10px] text-slate-600">
                          {product.category}
                        </span>
                      </div>

                      <h2 className="mt-1.5 line-clamp-1 text-lg font-bold text-slate-950 group-hover:text-teal-800">
                        {product.name}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/60 px-5 py-4">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Unit Price
                      </span>
                      <span className="text-lg font-extrabold text-slate-950 tabular-nums">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <Link
                      to={`/products/${product._id}`}
                      className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;