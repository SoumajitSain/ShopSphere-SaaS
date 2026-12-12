import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const INITIAL_FORM = {
  name: '',
  brand: '',
  region: 'India & Asia',
  description: '',
  category: 'Smartphones',
  price: '',
  stock: '',
  image: '',
};

const CATEGORIES = [
  'Smartphones',
  'Electronics',
  'Fashion',
  'Home',
  'Books',
  'Accessories',
  'General',
];

const REGIONS = [
  'India & Asia',
  'North America',
  'European Union',
  'South Africa',
  'Latin America',
];

const ClearAuditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="m10 11 4 4" />
    <path d="m14 11-4 4" />
  </svg>
);

const AdminDashboard = () => {
  const { user: currentUser } = useAuth();

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [clearingAudit, setClearingAudit] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, productsRes, usersRes] = await Promise.all([
        axiosClient.get('/users/dashboard-stats'),
        axiosClient.get('/products'),
        axiosClient.get('/users'),
      ]);

      setStats(statsRes.data);
      setProducts(productsRes.data.products || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load admin console data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const clearSelectedFile = () => {
    setImageFile(null);
    const fileInput = document.getElementById('product-image-file');
    if (fileInput) fileInput.value = '';
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingProductId(null);
    clearSelectedFile();
  };

  const handleEditClick = (product) => {
    setEditingProductId(product._id);
    setFormData({
      name: typeof product.name === 'string' ? product.name : '',
      brand: typeof product.brand === 'string' ? product.brand : '',
      region: typeof product.region === 'string' ? product.region : 'India & Asia',
      description: typeof product.description === 'string' ? product.description : '',
      category: typeof product.category === 'string' ? product.category : 'General',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      image: typeof product.image === 'string' ? product.image : '',
    });
    clearSelectedFile();
    setBanner({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    setBanner({ type: '', message: '' });

    try {
      const cleanImageUrl =
        typeof formData.image === 'string' ? formData.image.trim() : '';

      const payload = new FormData();
      payload.append('name', String(formData.name || '').trim());
      payload.append('brand', String(formData.brand || '').trim() || 'ShopSphere Partner');
      payload.append('region', String(formData.region || 'India & Asia'));
      payload.append('description', String(formData.description || '').trim());
      payload.append('category', String(formData.category || 'General'));
      payload.append('price', String(Number(formData.price)));
      payload.append('stock', String(Number(formData.stock)));

      if (imageFile) {
        payload.append('image', imageFile);
      } else if (cleanImageUrl) {
        payload.append('image', cleanImageUrl);
      }

      if (editingProductId) {
        await axiosClient.put(`/products/${editingProductId}`, payload);
        setBanner({ type: 'success', message: 'Product updated and logged in audit trail.' });
      } else {
        await axiosClient.post('/products', payload);
        setBanner({ type: 'success', message: 'Product created and uploaded.' });
      }

      resetForm();
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        message:
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Unable to save product.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleClearAuditLogs = async () => {
    const confirmed = window.confirm('Clear all recent audit activity logs?');
    if (!confirmed) return;

    setClearingAudit(true);
    setBanner({ type: '', message: '' });

    try {
      await axiosClient.delete('/users/audit-logs');
      setStats((prev) => (prev ? { ...prev, recentLogs: [] } : prev));
      setBanner({ type: 'success', message: 'Audit activity cleared.' });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        message: err.response?.data?.message || 'Failed to clear audit logs.',
      });
    } finally {
      setClearingAudit(false);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    const confirmed = window.confirm(`Delete "${productName}" permanently?`);
    if (!confirmed) return;

    try {
      await axiosClient.delete(`/products/${productId}`);
      setBanner({ type: 'success', message: `Deleted "${productName}".` });
      if (editingProductId === productId) resetForm();
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete product.',
      });
    }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    const confirmed = window.confirm(`Remove user account "${userEmail}"?`);
    if (!confirmed) return;

    try {
      await axiosClient.delete(`/users/${userId}`);
      setBanner({ type: 'success', message: `Removed user ${userEmail}.` });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete user.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Operations &amp; Governance
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Admin Console
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          Signed in as <span className="font-semibold text-slate-800">{currentUser?.email}</span>
        </p>
      </div>

      {/* Feedback Banner */}
      {banner.message && (
        <div
          className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
            banner.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {banner.message}
        </div>
      )}

      {/* KPI Metrics Row */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
            Total Products
          </p>
          <p className="mt-2 text-xl font-bold text-slate-950 tabular-nums sm:text-2xl">
            {loading ? '—' : stats?.totalProducts ?? 0}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
            Registered Users
          </p>
          <p className="mt-2 text-xl font-bold text-slate-950 tabular-nums sm:text-2xl">
            {loading ? '—' : stats?.totalUsers ?? 0}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
            Stock Alerts
          </p>
          <p className="mt-2 text-xl font-bold text-amber-700 tabular-nums sm:text-2xl">
            {loading
              ? '—'
              : (stats?.lowStockCount ?? 0) + (stats?.outOfStockCount ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            {stats?.lowStockCount ?? 0} low &bull; {stats?.outOfStockCount ?? 0} out
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
            Inventory Valuation
          </p>
          <p className="mt-2 break-words text-lg font-bold text-teal-800 tabular-nums sm:text-2xl">
            {loading
              ? '—'
              : `₹${Number(stats?.inventoryValue ?? 0).toLocaleString('en-IN')}`}
          </p>
        </div>
      </section>

      {/* Main Grid: Add/Edit Product Form + Audit Trail */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-950">
              {editingProductId ? 'Edit Product' : 'Add New Product'}
            </h2>
            {editingProductId && (
              <button
                type="button"
                onClick={resetForm}
                className="cursor-pointer text-xs font-semibold text-slate-600 underline hover:text-slate-900"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleProductSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700">
                  Product Name *
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Lava Agni 3 5G"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prod-brand" className="block text-xs font-semibold text-slate-700">
                  Brand &amp; Origin
                </label>
                <input
                  id="prod-brand"
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData((p) => ({ ...p, brand: e.target.value }))}
                  placeholder="Lava (Made in India)"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prod-category" className="block text-xs font-semibold text-slate-700">
                  Category *
                </label>
                <select
                  id="prod-category"
                  value={formData.category}
                  onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-region" className="block text-xs font-semibold text-slate-700">
                  Region *
                </label>
                <select
                  id="prod-region"
                  value={formData.region}
                  onChange={(e) => setFormData((p) => ({ ...p, region: e.target.value }))}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
                >
                  {REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700">
                  Price (₹) *
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                  placeholder="22999"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-700">
                  Stock Quantity *
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formData.stock}
                  onChange={(e) => setFormData((p) => ({ ...p, stock: e.target.value }))}
                  placeholder="15"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700">
                Description *
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                placeholder="Key features, specifications, and build highlights..."
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped && dropped.type.startsWith('image/')) {
                    setImageFile(dropped);
                  }
                }}
              >
                <label
                  htmlFor="product-image-file"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Upload Image (Cloudinary) — Click or Drag &amp; Drop
                </label>
                <input
                  id="product-image-file"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-dashed border-stone-400 bg-stone-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:border-teal-600 hover:file:bg-teal-800"
                />
                {imageFile && (
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-teal-800">{imageFile.name}</span>
                    <button
                      type="button"
                      onClick={clearSelectedFile}
                      className="ml-2 shrink-0 cursor-pointer font-semibold text-rose-700 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="prod-image-url" className="block text-xs font-semibold text-slate-700">
                  Or Image URL
                </label>
                <input
                  id="prod-image-url"
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProduct}
              className="w-full cursor-pointer rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {savingProduct
                ? 'Saving...'
                : editingProductId
                  ? 'Update Product'
                  : 'Publish Product'}
            </button>
          </form>
        </section>

        {/* Recent Admin Audit Log */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Recent Audit Activity</h2>
              <p className="mt-1 text-xs text-slate-500">
                Immutable record of admin mutations across catalog &amp; users.
              </p>
            </div>

            <button
              type="button"
              onClick={handleClearAuditLogs}
              disabled={clearingAudit || !stats?.recentLogs?.length}
              title="Clear audit activity"
              aria-label="Clear audit activity"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ClearAuditIcon />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {stats?.recentLogs?.length ? (
              stats.recentLogs.map((log) => (
                <div
                  key={log._id}
                  className="rounded-xl border border-stone-100 bg-stone-50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 font-medium text-slate-800">{log.details}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    By {log.admin?.name || 'Admin'} ({log.admin?.email || 'system'})
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-stone-200 p-6 text-center text-xs text-slate-400">
                No audit logs recorded yet.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Product Inventory Management */}
      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-950">
          Catalog Inventory ({products.length})
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:hidden">
          {products.map((product) => (
            <div
              key={product._id}
              className="rounded-xl border border-stone-200 bg-stone-50/50 p-4"
            >
              <div className="flex items-start gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-16 w-16 shrink-0 rounded-lg bg-stone-200 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{product.name}</p>
                  <p className="text-xs text-slate-500">
                    {product.brand || product.category} &bull; {product.region || 'India & Asia'}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-teal-800 tabular-nums">
                    ₹{Number(product.price).toLocaleString('en-IN')} &bull; Stock:{' '}
                    {product.stock}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEditClick(product)}
                  className="flex-1 cursor-pointer rounded-lg border border-stone-300 bg-white py-1.5 text-xs font-semibold text-slate-800 hover:bg-stone-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(product._id, product.name)}
                  className="flex-1 cursor-pointer rounded-lg bg-rose-600 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-stone-50/80">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-11 w-11 shrink-0 rounded-lg bg-stone-100 object-cover"
                      />
                      <div>
                        <span className="block font-semibold text-slate-900">{product.name}</span>
                        <span className="block text-xs text-slate-500">
                          {product.brand || 'ShopSphere Partner'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{product.category}</td>
                  <td className="px-4 py-3 text-slate-600">{product.region || 'India & Asia'}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        product.stock <= 0
                          ? 'bg-rose-100 text-rose-800'
                          : product.stock <= 5
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-3 pl-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditClick(product)}
                        className="cursor-pointer rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product._id, product.name)}
                        className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Registered Users Management */}
      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-950">Registered Users ({users.length})</h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="py-3 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => {
                const isSelf = currentUser?._id === u._id || currentUser?.id === u._id;
                return (
                  <tr key={u._id} className="hover:bg-stone-50/80">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.role === 'Admin'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-stone-100 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleDeleteUser(u._id, u.email)}
                        className="cursor-pointer rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isSelf ? 'Current Admin' : 'Delete User'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;