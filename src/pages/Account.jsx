import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  LogOut,
  Package,
  Truck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { PRODUCTS } from '../data/products';
import { formatINR } from '../utils/format';

const STATUS_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000;

function parseIstMs(val) {
  if (!val) return 0;
  const normalized = String(val).includes('IST')
    ? String(val).replace(' IST', ' GMT+0530')
    : String(val);
  const ms = new Date(normalized).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

function getRemainingCancelTime(isoOrIst) {
  const placedMs = parseIstMs(isoOrIst);
  if (!placedMs) return 0;
  return Math.max(0, CANCEL_WINDOW_MS - (Date.now() - placedMs));
}

function formatRemaining(ms) {
  const totalMins = Math.floor(ms / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hrs}h ${mins}m`;
}

function formatDate(val) {
  if (!val) return '';
  if (String(val).includes('IST')) return val;
  try {
    return new Date(val).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return val;
  }
}

export default function Account() {
  const { user, isAuthenticated, loading, orders, activities, login, signup, logout, cancelOrder } = useAuth();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'activity' | 'wishlist'
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelError, setCancelError] = useState('');

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const wishlistedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await login(form.email, form.password);
        if (!res.ok) setError(res.error);
      } else {
        const res = await signup(form);
        if (!res.ok) setError(res.error);
        else if (res.needsConfirmation) setNotice(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="pt-36 pb-24 px-4 text-center bg-[#EAE8E3] min-h-screen">
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B6963]">
          LOADING ACCOUNT...
        </p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="pt-28 pb-24 px-4 sm:px-8 min-h-screen bg-[#EAE8E3]">
        <div className="max-w-md mx-auto bg-[#F2F0EC] border border-[#111111]/15 p-8 sm:p-10 mt-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
              ZEVI MEMBER ACCESS
            </span>
            <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight mt-1">
              {mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
            </h1>
            <p className="text-xs text-[#6B6963] mt-2">
              {mode === 'login'
                ? 'Log in to view your order history and track deliveries.'
                : 'Sign up to save your orders, activities, and wishlist.'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 border border-[#111111]/20 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2.5 text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#111111] text-[#EAE8E3]'
                  : 'text-[#111111] hover:bg-[#E3E0DA]'
              }`}
            >
              LOGIN
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-2.5 text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#111111] text-[#EAE8E3]'
                  : 'text-[#111111] hover:bg-[#E3E0DA]'
              }`}
            >
              SIGN UP
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full bg-[#EAE8E3] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full bg-[#EAE8E3] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter password'}
                className="w-full bg-[#EAE8E3] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
              />
            </div>

            {error && (
              <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                {error}
              </p>
            )}

            {notice && (
              <p className="text-[11px] text-[#111111] bg-[#E3E0DA] border border-[#111111]/20 px-3 py-2">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'PLEASE WAIT...'
                : mode === 'login'
                  ? 'SIGN IN'
                  : 'CREATE ACCOUNT'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 min-h-screen bg-[#EAE8E3]">
      <div className="max-w-[1180px] mx-auto space-y-10">
        {/* Profile Header */}
        <div className="pb-8 border-b border-[#111111]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-[#111111] text-[#EAE8E3] flex items-center justify-center shrink-0">
              <User className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
                MEMBER ACCOUNT
              </span>
              <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
                {user.name}
              </h1>
              <p className="text-xs text-[#6B6963] mt-0.5">
                {user.email} • Member since {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#111111] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" /> SIGN OUT
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#F2F0EC] border border-[#111111]/10 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              TOTAL ORDERS
            </span>
            <p className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold mt-1">
              {orders.length}
            </p>
          </div>
          <div className="bg-[#F2F0EC] border border-[#111111]/10 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              ACTIVITIES
            </span>
            <p className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold mt-1">
              {activities.length}
            </p>
          </div>
          <div className="bg-[#F2F0EC] border border-[#111111]/10 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              WISHLIST SAVED
            </span>
            <p className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold mt-1">
              {wishlistedProducts.length}
            </p>
          </div>
        </div>

        {/* Account Navigation Tabs */}
        <div className="flex items-center gap-2 sm:gap-3 border-b border-[#111111]/12 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#6B6963] hover:text-[#111111]'
            }`}
          >
            <Package className="w-4 h-4" /> ORDER HISTORY ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'activity'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#6B6963] hover:text-[#111111]'
            }`}
          >
            <Activity className="w-4 h-4" /> RECENT ACTIVITY
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'wishlist'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#6B6963] hover:text-[#111111]'
            }`}
          >
            <Heart className="w-4 h-4" /> WISHLIST ({wishlistedProducts.length})
          </button>
        </div>

        {/* Tab Content: ORDER HISTORY */}
        {activeTab === 'orders' && (
          <section className="space-y-5">
            {orders.length === 0 ? (
              <div className="bg-[#F2F0EC] border border-[#111111]/12 p-12 text-center space-y-4">
                <Package className="w-10 h-10 stroke-[1.3] text-[#6B6963] mx-auto" />
                <p className="text-sm font-medium tracking-[0.12em] uppercase">
                  No orders yet
                </p>
                <p className="text-xs text-[#6B6963] max-w-sm mx-auto">
                  When you place an order, it will appear right here with live status tracking and item details.
                </p>
                <Link
                  to="/shop"
                  className="inline-block px-7 py-3 bg-[#111111] text-[#EAE8E3] text-[10px] font-semibold tracking-[0.18em] uppercase"
                >
                  EXPLORE CUSTOM TEES
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const isOpen = expandedOrder === order.orderId;
                const currentStepIdx = Math.max(
                  0,
                  STATUS_STEPS.indexOf(order.status || 'Confirmed')
                );
                return (
                  <div
                    key={order.orderId}
                    className="bg-[#F2F0EC] border border-[#111111]/12 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedOrder(isOpen ? null : order.orderId)}
                      className="w-full p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#ECEAE4] transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-[var(--font-display)] text-base font-bold">
                            {order.orderId}
                          </span>
                          <span className="px-2.5 py-0.5 bg-[#111111] text-[#EAE8E3] text-[9px] font-semibold tracking-[0.18em] uppercase">
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B6963]">
                          Placed on {formatDate(order.date)} • {order.city} • {order.paymentMethod}
                        </p>
                      </div>

                      <div className="flex items-center gap-5">
                        <span className="text-sm font-bold">
                          {formatINR(order.total)}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#111111]/10 space-y-6">
                        {/* Tracking Timeline or Cancelled Notice */}
                        {order.status === 'Cancelled' ? (
                          <div className="pt-3 bg-[#E3E0DA] px-4 py-3 text-xs text-[#6B6963]">
                            This order has been <span className="font-semibold text-[#111111]">cancelled</span>.
                          </div>
                        ) : (
                          <div className="pt-3">
                            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6B6963] flex items-center gap-1.5 mb-4">
                              <Truck className="w-3.5 h-3.5" /> ORDER TRACKING
                            </span>
                            <div className="grid grid-cols-4 gap-2">
                              {STATUS_STEPS.map((step, idx) => {
                                const done = idx <= currentStepIdx;
                                return (
                                  <div key={step} className="space-y-1.5">
                                    <div
                                      className={`h-1.5 w-full ${
                                        done ? 'bg-[#111111]' : 'bg-[#111111]/15'
                                      }`}
                                    />
                                    <span
                                      className={`text-[10px] tracking-[0.12em] uppercase block ${
                                        done
                                          ? 'text-[#111111] font-semibold'
                                          : 'text-[#6B6963]'
                                      }`}
                                    >
                                      {step}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Items */}
                        <div className="space-y-3">
                          {order.items?.map((item, idx) => (
                            <div
                              key={`${order.orderId}-${item.id}-${idx}`}
                              className="flex items-center gap-4 text-xs bg-[#EAE8E3] p-3"
                            >
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-16 object-cover bg-[#E3E0DA] shrink-0"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{item.name}</p>
                                <p className="text-[10px] text-[#6B6963] uppercase tracking-[0.12em]">
                                  {item.color} • SIZE {item.size} × {item.quantity}
                                </p>
                              </div>
                              <span className="font-semibold">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#111111]/10">
                          {order.address ? (
                            <p className="text-[11px] text-[#6B6963]">
                              Shipping to:{' '}
                              <span className="text-[#111111] font-medium">
                                {order.address}, {order.city}
                              </span>
                            </p>
                          ) : (
                            <span />
                          )}

                          {/* 24-Hour Order Cancellation Control */}
                          {order.status !== 'Cancelled' && order.status !== 'Delivered' && (() => {
                            const remainingMs = getRemainingCancelTime(order.date);
                            const canCancel = remainingMs > 0;

                            if (!canCancel) {
                              return (
                                <span className="text-[10px] tracking-[0.14em] uppercase text-[#6B6963]">
                                  Cancellation window expired (24h limit)
                                </span>
                              );
                            }

                            if (confirmCancelId === order.orderId) {
                              return (
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[11px] text-[#111111]">
                                    Cancel this order?
                                  </span>
                                  <button
                                    type="button"
                                    disabled={cancellingId === order.id}
                                    onClick={async () => {
                                      setCancelError('');
                                      setCancellingId(order.id);
                                      const res = await cancelOrder(order);
                                      setCancellingId(null);
                                      if (!res.ok) setCancelError(res.error);
                                      else setConfirmCancelId(null);
                                    }}
                                    className="px-3.5 py-2 bg-[#111111] text-[#EAE8E3] text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer disabled:opacity-50"
                                  >
                                    {cancellingId === order.id ? 'CANCELLING...' : 'CONFIRM CANCEL'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(null)}
                                    className="px-3 py-2 border border-[#111111]/30 text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer"
                                  >
                                    KEEP ORDER
                                  </button>
                                </div>
                              );
                            }

                            return (
                              <div className="flex flex-col sm:items-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCancelError('');
                                    setConfirmCancelId(order.orderId);
                                  }}
                                  className="px-4 py-2 border border-[#111111] text-[#111111] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                                >
                                  CANCEL ORDER
                                </button>
                                <span className="text-[10px] text-[#6B6963]">
                                  Valid for {formatRemaining(remainingMs)}
                                </span>
                              </div>
                            );
                          })()}
                        </div>

                        {cancelError && confirmCancelId === order.orderId && (
                          <p className="text-[11px] text-red-700">{cancelError}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* Tab Content: RECENT ACTIVITY */}
        {activeTab === 'activity' && (
          <section className="bg-[#F2F0EC] border border-[#111111]/12 divide-y divide-[#111111]/10">
            {activities.length === 0 ? (
              <p className="p-8 text-xs text-[#6B6963] text-center">
                No recent account activity recorded yet.
              </p>
            ) : (
              activities.map((act) => (
                <div
                  key={act.id}
                  className="p-5 flex items-start justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-3">
                    {act.type === 'order' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-4 h-4 text-[#6B6963] shrink-0 mt-0.5" />
                    )}
                    <span className="text-[#111111]">{act.message}</span>
                  </div>
                  <span className="text-[10px] text-[#6B6963] whitespace-nowrap">
                    {formatDate(act.timestamp)}
                  </span>
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab Content: WISHLIST */}
        {activeTab === 'wishlist' && (
          <section>
            {wishlistedProducts.length === 0 ? (
              <div className="bg-[#F2F0EC] border border-[#111111]/12 p-12 text-center">
                <p className="text-xs text-[#6B6963]">
                  Your wishlist is currently empty.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {wishlistedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#F2F0EC] border border-[#111111]/10 flex flex-col"
                  >
                    <Link to={`/product/${p.slug}`} className="aspect-[3/4] overflow-hidden">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="p-3 space-y-2">
                      <p className="text-xs font-medium truncate">{p.name}</p>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold">{formatINR(p.price)}</span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="text-[10px] uppercase tracking-[0.12em] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
