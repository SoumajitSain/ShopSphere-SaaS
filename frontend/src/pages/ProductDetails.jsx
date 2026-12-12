import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://placehold.co/600x600?text=ShopSphere+Product';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, openCheckoutWithItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedNotice, setAddedNotice] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      setAddedNotice('');
      setOrderConfirmed(null);
      setQuantity(1);

      try {
        const { data } = await axiosClient.get(`/products/${id}`);
        setProduct(data.product || null);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load product details.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleDecreaseQty = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncreaseQty = () => {
    if (!product) return;
    setQuantity((prev) => Math.min(Math.max(1, Number(product.stock) || 1), prev + 1));
  };

  const handleAddToCart = () => {
    if (!product || Number(product.stock) <= 0) return;
    addToCart?.(product, quantity);
    setOrderConfirmed(null);
    setAddedNotice(`Added ${quantity} × ${product.name} to cart.`);
  };

  const handleBuyNow = () => {
    if (!product || Number(product.stock) <= 0) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    addToCart?.(product, quantity);
    if (typeof openCheckoutWithItem === 'function') {
      openCheckoutWithItem(product, quantity);
    }

    const totalAmount = Number(product.price) * quantity;
    setAddedNotice('');
    setOrderConfirmed({
      qty: quantity,
      name: product.name,
      total: totalAmount,
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-stone-100" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <p className="font-semibold">{error || 'Product not found.'}</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const outOfStock = Number(product.stock) <= 0;
  const displayImage =
    product.image && product.image.trim() ? product.image.trim() : FALLBACK_IMAGE;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/"
          className="text-sm font-medium text-slate-600 transition hover:text-slate-950"
        >
          &larr; Back to Storefront
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
        {/* Product Image */}
        <div className="flex items-center justify-center overflow-hidden rounded-2xl bg-stone-100 lg:col-span-6">
          <img
            src={displayImage}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-80 w-full object-contain sm:h-96"
          />
        </div>

        {/* Product Info & Actions */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                {product.category}
              </span>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                {product.region || 'India & Asia'}
              </span>
            </div>

            {product.brand && (
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-teal-700">
                {product.brand}
              </p>
            )}

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-2xl font-bold text-slate-950 tabular-nums">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </p>

            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
          </div>

          <div className="mt-8 border-t border-stone-200 pt-6">
            {addedNotice && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                {addedNotice}
              </div>
            )}

            {orderConfirmed && (
              <div className="mb-4 rounded-xl border border-teal-300 bg-teal-50 p-4 text-xs text-teal-950">
                <p className="font-bold">
                  Purchase Confirmed · {orderConfirmed.orderId}
                </p>
                <p className="mt-1 tabular-nums">
                  {orderConfirmed.qty} × {orderConfirmed.name} — Total ₹
                  {orderConfirmed.total.toLocaleString('en-IN')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                QTY
              </span>

              <div className="inline-flex items-center rounded-xl border border-stone-300 bg-stone-50">
                <button
                  type="button"
                  onClick={handleDecreaseQty}
                  disabled={outOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="cursor-pointer px-3.5 py-2 text-sm font-bold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &minus;
                </button>
                <span className="min-w-8 text-center text-sm font-bold text-slate-950 tabular-nums">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncreaseQty}
                  disabled={outOfStock || quantity >= Number(product.stock)}
                  aria-label="Increase quantity"
                  className="cursor-pointer px-3.5 py-2 text-sm font-bold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <span className="text-xs text-slate-500 tabular-nums">
                {outOfStock ? 'Out of stock' : `${product.stock} available`}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="cursor-pointer rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={outOfStock}
                className="cursor-pointer rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now &middot; ₹{(Number(product.price) * quantity).toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;