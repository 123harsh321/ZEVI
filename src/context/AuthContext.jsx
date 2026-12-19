import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null);
      setOrders([]);
      setActivities([]);
      return;
    }

    // Load or ensure profile
    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (prof) {
      setProfile({
        id: prof.id,
        name: prof.full_name,
        email: prof.email,
        isAdmin: Boolean(prof.is_admin),
        createdAt: prof.created_at_ist,
      });
    } else {
      const fallbackName =
        authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'ZEVI Member';
      const { data: insertedProf } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.id,
          full_name: fallbackName,
          email: authUser.email,
        })
        .select()
        .maybeSingle();
      setProfile({
        id: authUser.id,
        name: fallbackName,
        email: authUser.email,
        isAdmin: false,
        createdAt: insertedProf?.created_at_ist || '',
      });
    }

    // Load orders
    const { data: orderRows } = await supabase
      .from('orders')
      .select('*');

    if (orderRows) {
      const mapped = orderRows.map((o) => ({
        id: o.id,
        orderId: o.order_id,
        customer: o.customer_name,
        email: o.email,
        city: o.city,
        address: o.address,
        paymentMethod: o.payment_method,
        upiRef: o.upi_ref,
        total: o.total,
        status: o.status,
        items: o.items || [],
        date: o.created_at_ist,
      }));
      mapped.sort((a, b) => {
        const ta = new Date(String(a.date || '').replace(' IST', ' GMT+0530')).getTime() || 0;
        const tb = new Date(String(b.date || '').replace(' IST', ' GMT+0530')).getTime() || 0;
        return tb - ta;
      });
      setOrders(mapped);
    }

    // Load activities
    const { data: actRows } = await supabase
      .from('customer_activities')
      .select('*');

    if (actRows) {
      const mappedActs = actRows.map((a) => ({
        id: a.id,
        email: a.email,
        type: a.type,
        message: a.message,
        timestamp: a.created_at_ist,
      }));
      mappedActs.sort((a, b) => {
        const ta = new Date(String(a.timestamp || '').replace(' IST', ' GMT+0530')).getTime() || 0;
        const tb = new Date(String(b.timestamp || '').replace(' IST', ' GMT+0530')).getTime() || 0;
        return tb - ta;
      });
      setActivities(mappedActs);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      loadUserData(initialSession?.user || null).finally(() => {
        if (mounted) setLoading(false);
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadUserData(nextSession?.user || null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserData]);

  const logActivity = async (authUser, type, message) => {
    if (!authUser) return;
    const { data, error } = await supabase
      .from('customer_activities')
      .insert({
        user_id: authUser.id,
        email: authUser.email,
        type,
        message,
      })
      .select()
      .single();

    if (!error && data) {
      setActivities((prev) => [
        {
          id: data.id,
          email: data.email,
          type: data.type,
          message: data.message,
          timestamp: data.created_at_ist,
        },
        ...prev,
      ]);
    }
  };

  const signup = async ({ name, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    if (!cleanName) return { ok: false, error: 'Please enter your full name.' };
    if (!cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user && data.session) {
      await logActivity(data.user, 'account', 'Created ZEVI member account.');
      return { ok: true, user: data.user };
    }

    return {
      ok: true,
      needsConfirmation: true,
      message: 'Account created! Please check your email inbox to confirm your email address, then sign in.',
    };
  };

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user) {
      await logActivity(data.user, 'auth', 'Signed in to ZEVI account.');
    }

    return { ok: true, user: data.user };
  };

  const logout = async () => {
    if (session?.user) {
      await logActivity(session.user, 'auth', 'Signed out of ZEVI account.');
    }
    await supabase.auth.signOut();
  };

  const addOrder = async (order) => {
    const authUser = session?.user || null;
    const orderEmail = (order.email || authUser?.email || '').trim().toLowerCase();

    const { data, error } = await supabase
      .from('orders')
      .insert({
        order_id: order.orderId,
        user_id: authUser?.id || null,
        customer_name: order.customer,
        email: orderEmail,
        city: order.city || '',
        address: order.address || '',
        payment_method: order.paymentMethod,
        upi_ref: order.upiRef || null,
        total: order.total,
        status: order.status || 'Confirmed',
        items: order.items || [],
      })
      .select()
      .single();

    if (!error && data && authUser) {
      setOrders((prev) => [
        {
          id: data.id,
          orderId: data.order_id,
          customer: data.customer_name,
          email: data.email,
          city: data.city,
          address: data.address,
          paymentMethod: data.payment_method,
          upiRef: data.upi_ref,
          total: data.total,
          status: data.status,
          items: data.items || [],
          date: data.created_at_ist,
        },
        ...prev,
      ]);

      await logActivity(
        authUser,
        'order',
        `Placed order ${data.order_id} (${(data.items || []).length} item${(data.items || []).length === 1 ? '' : 's'} — ${data.payment_method}).`
      );
    }
  };

  const cancelOrder = async (order) => {
    const authUser = session?.user;
    if (!authUser) return { ok: false, error: 'Please sign in to cancel an order.' };

    const elapsedMs =
      Date.now() -
      new Date(String(order.date || '').replace(' IST', ' GMT+0530')).getTime();
    if (elapsedMs > 24 * 60 * 60 * 1000) {
      return { ok: false, error: 'Cancellation window expired (24 hours have passed).' };
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'Cancelled' })
      .eq('id', order.id)
      .select()
      .maybeSingle();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message || 'Unable to cancel order. The 24-hour window may have expired.',
      };
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'Cancelled' } : o))
    );

    await logActivity(
      authUser,
      'order',
      `Cancelled order ${order.orderId} within the 24-hour window.`
    );

    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user: profile,
        isAuthenticated: Boolean(session?.user && profile),
        loading,
        orders,
        activities,
        login,
        signup,
        logout,
        addOrder,
        cancelOrder,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
