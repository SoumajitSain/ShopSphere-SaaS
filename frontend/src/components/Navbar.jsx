import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BrandMark = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-9 w-9 shrink-0"
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="10" className="fill-slate-950" />
    <circle cx="18" cy="18" r="10.5" className="stroke-teal-400" strokeWidth="1.75" />
    <ellipse
      cx="18"
      cy="18"
      rx="13.5"
      ry="5.2"
      transform="rotate(-28 18 18)"
      className="stroke-amber-300"
      strokeWidth="1.5"
    />
    <circle cx="18" cy="18" r="3" className="fill-teal-300" />
  </svg>
);

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState('catalog');
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname !== '/') {
      setSelectedSection(null);
    } else if (location.hash === '#catalog-grid') {
      setSelectedSection('collections');
    } else {
      setSelectedSection('catalog');
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    navigate('/');
  };

  const closeAll = () => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const handleCatalogClick = () => {
    setSelectedSection('catalog');
    closeAll();
  };

  const handleCollectionsClick = (e) => {
    setSelectedSection('collections');
    closeAll();
    if (location.pathname === '/') {
      const target = document.getElementById('catalog-grid');
      if (target) {
        e.preventDefault();
        window.history.replaceState(null, '', '/#catalog-grid');
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const isCatalogActive = location.pathname === '/' && selectedSection === 'catalog';
  const isCollectionsActive = location.pathname === '/' && selectedSection === 'collections';

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Custom Geometric Brand Identity */}
        <Link
          to="/"
          onClick={handleCatalogClick}
          className="group flex items-center gap-3"
        >
          <BrandMark />
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="text-[17px] font-extrabold tracking-tight text-slate-950">
                ShopSphere
              </span>
              <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 ring-1 ring-inset ring-teal-600/20">
                SaaS
              </span>
            </div>
            <span className="mt-1 block text-[11px] font-medium text-slate-500">
              Inventory &amp; Commerce Cloud
            </span>
          </div>
        </Link>

        {/* Center: Primary Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            to="/"
            onClick={handleCatalogClick}
            className={`relative py-1 text-sm font-semibold transition ${
              isCatalogActive ? 'text-teal-700' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Catalog
            {isCatalogActive && (
              <span className="absolute inset-x-0 -bottom-[19px] h-0.5 rounded-full bg-teal-700" />
            )}
          </Link>

          <a
            href="/#catalog-grid"
            onClick={handleCollectionsClick}
            className={`relative py-1 text-sm font-semibold transition ${
              isCollectionsActive ? 'text-teal-700' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Collections
            {isCollectionsActive && (
              <span className="absolute inset-x-0 -bottom-[19px] h-0.5 rounded-full bg-teal-700" />
            )}
          </a>

          {isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-slate-950 text-white'
                    : 'bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-300 hover:bg-amber-100'
                }`
              }
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Admin Console
            </NavLink>
          )}
        </nav>

        {/* Right: Clean Account Dropdown & Primary CTA */}
        <div className="hidden items-center gap-3 md:flex" ref={dropdownRef}>
          {!isAuthenticated ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-stone-300 hover:bg-stone-100"
                >
                  <span>Sign In</span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`h-4 w-4 text-slate-500 transition ${accountMenuOpen ? 'rotate-180' : ''}`}
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-stone-200 bg-white p-1.5 shadow-lg">
                    <Link
                      to="/login"
                      onClick={closeAll}
                      className="block rounded-xl px-3.5 py-2.5 transition hover:bg-stone-50"
                    >
                      <span className="block text-xs font-bold text-slate-900">
                        Customer Sign In
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Browse &amp; track catalog items
                      </span>
                    </Link>
                    <div className="my-1 border-t border-stone-100" />
                    <Link
                      to="/admin/login"
                      onClick={closeAll}
                      className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-900 hover:text-white group"
                    >
                      <span className="block text-xs font-bold text-slate-900 group-hover:text-teal-300">
                        Admin Portal &rarr;
                      </span>
                      <span className="block text-[11px] text-slate-500 group-hover:text-slate-300">
                        Manage inventory &amp; audit logs
                      </span>
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/register"
                onClick={closeAll}
                className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1.5 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                    {user.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-800 md:hidden"
        >
          {mobileMenuOpen ? (
            <span className="text-lg font-bold">&times;</span>
          ) : (
            <span className="flex flex-col gap-1">
              <span className="block h-0.5 w-4 bg-slate-800" />
              <span className="block h-0.5 w-4 bg-slate-800" />
              <span className="block h-0.5 w-4 bg-slate-800" />
            </span>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col space-y-2">
            <Link
              to="/"
              onClick={handleCatalogClick}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100"
            >
              Catalog Storefront
            </Link>

            <a
              href="/#catalog-grid"
              onClick={handleCollectionsClick}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100"
            >
              Collections
            </a>

            {isAdmin && (
              <NavLink
                to="/admin/dashboard"
                onClick={closeAll}
                className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900"
              >
                Admin Console
              </NavLink>
            )}

            {!isAuthenticated ? (
              <div className="grid grid-cols-1 gap-2 border-t border-stone-100 pt-3">
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="rounded-xl border border-stone-200 py-2.5 text-center text-xs font-semibold text-slate-800"
                >
                  Customer Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={closeAll}
                  className="rounded-xl bg-slate-950 py-2.5 text-center text-xs font-semibold text-white"
                >
                  Create Account
                </Link>
                <Link
                  to="/admin/login"
                  onClick={closeAll}
                  className="rounded-xl bg-stone-100 py-2 text-center text-xs font-semibold text-slate-700"
                >
                  Admin Portal Login
                </Link>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{user.name}</p>
                  <p className="text-xs text-teal-700">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;