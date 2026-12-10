import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const destination = location.state?.from?.pathname || '/admin/dashboard';

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await login(formData);
      if (data.user?.role !== 'Admin') {
        logout();
        setError('This portal is restricted to Admin accounts only.');
        return;
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
          Restricted Operations Access
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
          Admin Console Sign In
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">
          Manage catalog inventory, Cloudinary assets, user accounts, and audit logs.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/70 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-slate-200">
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@shopsphere.io"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-teal-400"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-slate-200"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-teal-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full cursor-pointer rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Verifying Admin...' : 'Enter Admin Console'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Looking for the customer storefront?{' '}
          <Link to="/" className="font-semibold text-teal-400 hover:underline">
            Back to Storefront
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;