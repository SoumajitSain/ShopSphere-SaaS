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
    <div className="pb-14 sm:pb-16">
      {/* Ethereal Dark Architectural Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-800/90 bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-1/5 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-7 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-[11px] font-semibold text-teal-200 shadow-xs backdrop-blur-sm sm:px-3.5 sm:text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-teal-300" />
              Global Brand &amp; Live Inventory Engine
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-5xl sm:leading-[1.12]">
              Modern commerce built on{' '}
              <span className="bg-gradient-to-r from-teal-200 via-emerald-200 to-amber-200 bg-clip-text text-transparent">
                verified stock clarity.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
              Featuring top-selling Indian &amp; Asian innovations alongside global brands from
              North America, the European Union, South Africa, and Latin America.
            </p>

            {/* Aligned Customer-Friendly Metrics Strip */}
            <div className="mt-6 grid max-w-xl grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 shadow-xl backdrop-blur-md sm:mt-8 sm:gap-3 sm:p-3.5">
              <div className="flex min-w-0 flex-col justify-between rounded-xl border border-transparent bg-slate-900/70 p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-teal-400/30 hover:bg-slate-900/95 sm:p-3">
                <span className="block truncate text-[9px] font-bold uppercase tracking-wider text-slate-300 sm:text-[11px]">
                  Listed SKUs
                </span>
                <span className="my-1 block text-lg font-extrabold leading-none text-white tabular-nums sm:text-2xl">
                  {loading ? '—' : metrics.total}
                </span>
                <span className="block truncate text-[10px] text-slate-400">
                  Items in catalog
                </span>
              </div>

              <div className="flex min-w-0 flex-col justify-between rounded-xl border border-transparent bg-slate-900/70 p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-400/30 hover:bg-slate-900/95 sm:p-3">
                <span className="block truncate text-[9px] font-bold uppercase tracking-wider text-emerald-200/90 sm:text-[11px]">
                  Ready to Ship
                </span>
                <span className="my-1 block text-lg font-extrabold leading-none text-teal-300 tabular-nums sm:text-2xl">
                  {loading ? '—' : metrics.inStock}
                </span>
                <span className="block truncate text-[10px] text-slate-400">
                  Available now
                </span>
              </div>

              <div className="flex min-w-0 flex-col justify-between rounded-xl border border-transparent bg-slate-900/70 p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/30 hover:bg-slate-900/95 sm:p-3">
                <span className="block truncate text-[9px] font-bold uppercase tracking-wider text-amber-200/90 sm:text-[11px]">
                  Global Regions
                </span>
                <span className="my-1 block text-lg font-extrabold leading-none text-amber-300 tabular-nums sm:text-2xl">
                  {loading ? '—' : metrics.activeRegions}
                </span>
                <span className="block truncate text-[10px] text-slate-400">
                  Sourcing hubs
                </span>
              </div>
            </div>
          </div>

          {/* Right Ethereal Top-Selling Spotlight Card */}
          <div className="lg:col-span-5">
            {spotlightProduct ? (
              <div className="group relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-slate-900/95 via-slate-900 to-slate-950 shadow-[0_20px_60px_-15px_rgba(20,184,166,0.25)] transition duration-500 hover:-translate-y-1 hover:border-teal-400/40 sm:rounded-3xl">
                <div className="relative h-44 w-full overflow-hidden bg-slate-800 sm:h-56">
                  <img
                    src={spotlightProduct.image || FALLBACK_IMAGE}
                    alt={spotlightProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-amber-200/60 bg-gradient-to-r from-amber-300 to-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 shadow-sm sm:left-4 sm:top-4 sm:px-3 sm:text-[11px]">
                    Top Selling · {spotlightProduct.region || 'India & Asia'}
                  </span>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 sm:text-xs">
                    <span className="truncate font-semibold uppercase tracking-wider text-teal-300">
                      {spotlightProduct.brand || spotlightProduct.category}
                    </span>
                    <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 tabular-nums">
                      {spotlightProduct.stock} in stock
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base font-bold text-white transition group-hover:text-teal-200 sm:text-lg">
                    {spotlightProduct.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {spotlightProduct.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 sm:mt-5 sm:pt-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        Featured Price
                      </span>
                      <span className="text-lg font-extrabold text-white tabular-nums sm:text-xl">
                        ₹{Number(spotlightProduct.price).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <Link
                      to={`/products/${spotlightProduct._id}`}
                      className="rounded-xl bg-gradient-to-r from-teal-300 to-emerald-300 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:brightness-105 sm:px-4"
                    >
                      Inspect Item &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-slate-900/90 p-5 backdrop-blur-md sm:rounded-3xl sm:p-7">
                <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                  Catalog Ready for Launch
                </span>
                <h2 className="mt-3 text-lg font-bold text-white sm:text-xl">
                  No matching items in this filter
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  Clear your active filters or sign in to the Admin Console to manage products.
                </p>
                <div className="mt-4 flex flex-wrap gap-3 sm:mt-5">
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
      <div id="catalog-grid" className="mx-auto max-w-7xl px-3.5 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs sm:p-5">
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
                placeholder="Search brand, model, or region..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white sm:px-4"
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

          {/* Category Filter Pills (Scrollbar Kept) */}
          <div className="mt-3.5 flex flex-col gap-2 border-t border-stone-100 pt-3.5 sm:mt-4 sm:flex-row sm:items-center sm:pt-4">
            <span className="w-20 shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:text-[11px]">
              Category
            </span>
            <div className="flex flex-1 gap-2 overflow-x-auto pb-1.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 ${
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

          {/* Region / Origin Filter Pills (Scrollbar Kept) */}
          <div className="mt-3 flex flex-col gap-2 border-t border-stone-100 pt-3 sm:flex-row sm:items-center">
            <span className="w-20 shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:text-[11px]">
              Region
            </span>
            <div className="flex flex-1 gap-2 overflow-x-auto pb-1.5">
              {REGIONS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 ${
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

            <div className="flex shrink-0 items-center justify-between gap-3 pt-1 sm:justify-end sm:pt-0">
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

        {/* Product Grid: 2 Columns on Mobile, 3 Columns on Desktop */}
        {loading ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-6 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white p-3 sm:p-4"
              >
                <div className="h-36 w-full rounded-xl bg-stone-200 sm:h-52" />
                <div className="mt-3 h-3.5 w-20 rounded bg-stone-200 sm:mt-4 sm:h-4 sm:w-24" />
                <div className="mt-2 h-4 w-3/4 rounded bg-stone-200 sm:h-5" />
                <div className="mt-2 h-3.5 w-full rounded bg-stone-200 sm:h-4" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center sm:mt-7 sm:px-6 sm:py-16">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              No products match this combination
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500 sm:text-sm">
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
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-6 lg:grid-cols-3">
            {products.map((product, index) => {
              const badge = getStockBadge(product.stock);
              const isTopSelling = index < 3 && !hasActiveFilters && sortBy === 'newest';
              return (
                <article
                  key={product._id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-teal-600/40 hover:shadow-lg"
                >
                  <div>
                    <div className="relative h-36 w-full overflow-hidden bg-stone-100 sm:h-56">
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
                        className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs sm:left-3.5 sm:top-3.5 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px] ${badge.className}`}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${badge.dot}`} />
                        <span className="truncate">{badge.label}</span>
                      </span>
                      {isTopSelling && (
                        <span className="hidden rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 sm:absolute sm:right-3.5 sm:top-3.5 sm:inline-block">
                          Top Selling
                        </span>
                      )}
                      {product.region && (
                        <span className="absolute bottom-2 right-2 max-w-[85%] truncate rounded-lg bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs sm:bottom-3 sm:right-3 sm:px-2.5 sm:py-1">
                          {product.region}
                        </span>
                      )}
                    </div>

                    <div className="p-3 sm:p-5">
                      <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold uppercase tracking-wider sm:gap-2 sm:text-[11px]">
                        <span className="truncate text-teal-700">
                          {product.brand || product.category}
                        </span>
                        <span className="hidden shrink-0 rounded-md bg-stone-100 px-2 py-0.5 text-[10px] text-slate-600 sm:inline-block">
                          {product.category}
                        </span>
                      </div>

                      <h2 className="mt-1 line-clamp-1 text-sm font-bold text-slate-950 group-hover:text-teal-800 sm:mt-1.5 sm:text-lg">
                        {product.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:mt-1.5 sm:text-sm">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-stone-100 bg-stone-50/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-4">
                    <div>
                      <span className="block text-[9px] font-semibold uppercase tracking-wider text-slate-400 sm:text-[10px]">
                        Unit Price
                      </span>
                      <span className="text-sm font-extrabold text-slate-950 tabular-nums sm:text-lg">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <Link
                      to={`/products/${product._id}`}
                      className="rounded-xl bg-slate-950 px-3 py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-teal-700 sm:px-4 sm:py-2 sm:text-xs"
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