import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { supabase } from '../lib/supabase';
import { formatINR } from '../utils/format';

const ORDER_STATUSES = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function parseIstMs(val) {
  if (!val) return 0;
  const normalized = String(val).includes('IST')
    ? String(val).replace(' IST', ' GMT+0530')
    : String(val);
  const ms = new Date(normalized).getTime();
  return Number.isNaN(ms) ? 0 : ms;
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

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const { showToast } = useShop();

  const [tab, setTab] = useState('orders'); // 'orders' | 'customers'
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const fetchAdminData = useCallback(async () => {
    if (!user?.isAdmin) return;
    setFetching(true);
    try {
      const [{ data: orderRows }, { data: profileRows }] = await Promise.all([
        supabase.from('orders').select('*'),
        supabase.from('profiles').select('*'),
      ]);

      if (orderRows) {
        orderRows.sort(
          (a, b) => parseIstMs(b.created_at_ist) - parseIstMs(a.created_at_ist)
        );
        setOrders(orderRows);
      }
      if (profileRows) {
        profileRows.sort(
          (a, b) => parseIstMs(b.created_at_ist) - parseIstMs(a.created_at_ist)
        );
        setCustomers(profileRows);
      }
    } finally {
      setFetching(false);
    }
  }, [user?.isAdmin]);

  useEffect(() => {
    if (user?.isAdmin) {
      fetchAdminData();
    } else if (!loading) {
      setFetching(false);
    }
  }, [user?.isAdmin, loading, fetchAdminData]);

  const handleStatusChange = async (order, nextStatus) => {
    if (order.status === nextStatus) return;
    setUpdatingId(order.id);
    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', order.id);

    setUpdatingId(null);

    if (error) {
      showToast(`Failed to update ${order.order_id}: ${error.message}`);
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
    );
    showToast(`${order.order_id} updated to ${nextStatus}`);
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const revenue = activeOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const pending = orders.filter(
      (o) => o.status === 'Confirmed' || o.status === 'Processing'
    ).length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    return {
      total: orders.length,
      revenue,
      pending,
      delivered,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_id?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q) ||
        o.email?.toLowerCase().includes(q) ||
        o.city?.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  if (loading) {
    return (
      <main className="pt-36 pb-24 px-4 text-center bg-[#EAE8E3] min-h-screen">
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B6963]">
          VERIFYING ACCESS...
        </p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="pt-36 pb-24 px-4 text-center bg-[#EAE8E3] min-h-screen">
        <div className="max-w-md mx-auto bg-[#F2F0EC] border border-[#111111]/15 p-8 space-y-4">
          <ShieldAlert className="w-8 h-8 mx-auto text-[#111111]" />
          <h1 className="font-[var(--font-display)] text-2xl font-bold">
            ADMIN SIGN IN REQUIRED
          </h1>
          <p className="text-xs text-[#6B6963]">
            Please sign in with your ZEVI admin account to access the dashboard.
          </p>
          <Link
            to="/account"
            className="inline-block w-full py-3 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.18em] uppercase"
          >
            GO TO SIGN IN
          </Link>
        </div>
      </main>
    );
  }

  if (!user?.isAdmin) {
    return (
      <main className="pt-36 pb-24 px-4 text-center bg-[#EAE8E3] min-h-screen">
        <div className="max-w-md mx-auto bg-[#F2F0EC] border border-[#111111]/15 p-8 space-y-4">
          <ShieldAlert className="w-8 h-8 mx-auto text-[#111111]" />
          <h1 className="font-[var(--font-display)] text-2xl font-bold">
            ACCESS RESTRICTED
          </h1>
          <p className="text-xs text-[#6B6963]">
            Signed in as <span className="font-semibold text-[#111111]">{user?.email}</span>. This page is restricted to ZEVI store administrators.
          </p>
          <Link
            to="/"
            className="inline-block px-6 py-3 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.18em] uppercase"
          >
            RETURN TO STORE
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 min-h-screen bg-[#EAE8E3]">
      <div className="max-w-[1380px] mx-auto space-y-8">
        {/* Header */}
        <div className="pb-6 border-b border-[#111111]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
              ZEVI STORE OPERATIONS
            </span>
            <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              ADMIN DASHBOARD
            </h1>
          </div>

          <button
            type="button"
            onClick={fetchAdminData}
            disabled={fetching}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#111111] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
            REFRESH DATA
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F2F0EC] border border-[#111111]/12 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              TOTAL ORDERS
            </span>
            <p className="font-[var(--font-display)] text-3xl font-bold mt-1">
              {stats.total}
            </p>
          </div>
          <div className="bg-[#F2F0EC] border border-[#111111]/12 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              ACTIVE REVENUE
            </span>
            <p className="font-[var(--font-display)] text-3xl font-bold mt-1">
              {formatINR(stats.revenue)}
            </p>
          </div>
          <div className="bg-[#F2F0EC] border border-[#111111]/12 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              TO FULFILL
            </span>
            <p className="font-[var(--font-display)] text-3xl font-bold mt-1">
              {stats.pending}
            </p>
          </div>
          <div className="bg-[#F2F0EC] border border-[#111111]/12 p-5">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
              DELIVERED
            </span>
            <p className="font-[var(--font-display)] text-3xl font-bold mt-1">
              {stats.delivered}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-3 border-b border-[#111111]/12">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center gap-2 border-b-2 cursor-pointer ${
              tab === 'orders'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#6B6963] hover:text-[#111111]'
            }`}
          >
            <Package className="w-4 h-4" /> ORDERS ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center gap-2 border-b-2 cursor-pointer ${
              tab === 'customers'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#6B6963] hover:text-[#111111]'
            }`}
          >
            <Users className="w-4 h-4" /> CUSTOMERS ({customers.length})
          </button>
        </div>

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <section className="space-y-5">
            {/* Search & Status Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase border cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#111111] text-[#EAE8E3] border-[#111111]'
                        : 'border-[#111111]/20 hover:border-[#111111]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6963]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order ID, name, city..."
                  className="w-full bg-[#F2F0EC] border border-[#111111]/20 pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            {/* Order List */}
            {filteredOrders.length === 0 ? (
              <div className="bg-[#F2F0EC] border border-[#111111]/12 p-12 text-center text-xs text-[#6B6963]">
                No orders match the selected filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#F2F0EC] border border-[#111111]/12 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-[var(--font-display)] text-lg font-bold">
                            {order.order_id}
                          </span>
                          <span className="px-2.5 py-0.5 bg-[#111111] text-[#EAE8E3] text-[9px] font-semibold tracking-[0.18em] uppercase">
                            {order.status}
                          </span>
                          <span className="text-xs font-semibold">
                            {formatINR(order.total)}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B6963]">
                          <span className="text-[#111111] font-medium">
                            {order.customer_name}
                          </span>{' '}
                          ({order.email}) • {order.address}, {order.city}
                        </p>
                        <p className="text-[11px] text-[#6B6963]">
                          Placed {formatDate(order.created_at_ist)} • {order.payment_method}
                        </p>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-2.5 shrink-0">
                        <label className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963]">
                          UPDATE STATUS:
                        </label>
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order, e.target.value)}
                          className="bg-[#EAE8E3] border border-[#111111] px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer disabled:opacity-50"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {updatingId === order.id && (
                          <span className="text-[10px] uppercase tracking-[0.12em] text-[#6B6963]">
                            Saving...
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-[#111111]/10">
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={`${order.id}-item-${idx}`}
                          className="flex items-center gap-3 bg-[#EAE8E3] p-2.5 text-xs"
                        >
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-14 object-cover bg-[#E3E0DA] shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-medium truncate">{item.name}</p>
                            <p className="text-[10px] text-[#6B6963] uppercase tracking-[0.1em]">
                              {item.size} × {item.quantity} • {formatINR(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* CUSTOMERS TAB */}
        {tab === 'customers' && (
          <section className="bg-[#F2F0EC] border border-[#111111]/12 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#111111]/15 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6B6963]">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Email</th>
                  <th className="py-3.5 px-5">Role</th>
                  <th className="py-3.5 px-5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111111]/10">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3.5 px-5 font-medium">{c.full_name}</td>
                    <td className="py-3.5 px-5 text-[#6B6963]">{c.email}</td>
                    <td className="py-3.5 px-5">
                      {c.is_admin ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#111111] text-[#EAE8E3] text-[9px] font-semibold tracking-[0.16em] uppercase">
                          <CheckCircle2 className="w-3 h-3" /> ADMIN
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase tracking-[0.14em] text-[#6B6963]">
                          CUSTOMER
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-[#6B6963]">
                      {formatDate(c.created_at_ist)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
