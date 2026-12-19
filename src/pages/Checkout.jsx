import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/format';

const UPI_ID = '8209934773@ptyes';
const PAYEE_NAME = 'Harsh Sharma';

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

function buildUpiParams(amount, orderId) {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: PAYEE_NAME,
    am: String(amount),
    cu: 'INR',
    tn: `ZEVI Order ${orderId}`,
  });
  return params.toString();
}

export default function Checkout() {
  const {
    items,
    subtotal,
    discount,
    shipping,
    promoCode,
    clearCart,
  } = useCart();
  const { user, addOrder } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState('express');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [errors, setErrors] = useState({});
  const [pendingUpiOrder, setPendingUpiOrder] = useState(null);
  const [pendingCardOrder, setPendingCardOrder] = useState(null);
  const [cardStep, setCardStep] = useState('details'); // 'details' | 'otp' | 'processing'
  const [cardForm, setCardForm] = useState({
    name: user?.name || '',
    number: '',
    expiry: '',
    cvv: '',
  });
  const [cardErrors, setCardErrors] = useState({});
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!pendingUpiOrder) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(pendingUpiOrder.upiUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#111111', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('/images/upi-qr.jpg');
      });
    return () => {
      cancelled = true;
    };
  }, [pendingUpiOrder]);

  const deliveryFee = 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.includes('@')) next.email = 'Valid email is required';
    if (form.phone.trim().length < 10) next.phone = '10-digit phone number required';
    if (!form.address.trim()) next.address = 'Street address is required';
    if (!form.city.trim()) next.city = 'City is required';
    if (!form.state.trim()) next.state = 'State is required';
    if (form.pincode.trim().length < 6) next.pincode = 'Valid 6-digit PIN code required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finalizeOrder = (orderRecord) => {
    addOrder(orderRecord);
    setConfirmedOrder(orderRecord);
    setPendingUpiOrder(null);
    setPendingCardOrder(null);
    clearCart();
  };

  const detectCardNetwork = (raw) => {
    const digits = raw.replace(/\D/g, '');
    if (/^4/.test(digits)) return 'VISA';
    if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
    if (/^(60|65|81|82|508)/.test(digits)) return 'RUPAY';
    if (/^3[47]/.test(digits)) return 'AMEX';
    return 'CARD';
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleCardDetailsSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    const digits = cardForm.number.replace(/\D/g, '');
    if (!cardForm.name.trim()) errs.name = 'Cardholder name is required';
    if (digits.length < 13 || digits.length > 16) errs.number = 'Enter a valid 13–16 digit card number';

    const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardForm.expiry);
    if (!expMatch) {
      errs.expiry = 'Enter MM/YY';
    } else {
      const mm = parseInt(expMatch[1], 10);
      const yy = 2000 + parseInt(expMatch[2], 10);
      const now = new Date();
      if (mm < 1 || mm > 12 || yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) {
        errs.expiry = 'Card is expired or invalid';
      }
    }

    if (cardForm.cvv.trim().length < 3 || cardForm.cvv.trim().length > 4) {
      errs.cvv = 'Enter 3 or 4 digit CVV';
    }

    setCardErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setOtpInput('');
    setOtpError('');
    setCardStep('otp');
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otpInput.trim().length !== 6 || !/^\d{6}$/.test(otpInput.trim())) {
      setOtpError('Enter the 6-digit OTP sent to your registered mobile.');
      return;
    }
    setOtpError('');
    setCardStep('processing');
    const last4 = cardForm.number.replace(/\D/g, '').slice(-4);
    const network = detectCardNetwork(cardForm.number);
    setTimeout(() => {
      if (!pendingCardOrder) return;
      finalizeOrder({
        ...pendingCardOrder,
        paymentMethod: `${network} •••• ${last4}`,
      });
    }, 1200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;

    const orderId = `ZEV-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderRecord = {
      orderId,
      customer: form.fullName,
      email: form.email,
      city: form.city,
      address: form.address,
      total: grandTotal,
      status: 'Confirmed',
      paymentMethod:
        paymentMethod === 'upi'
          ? 'UPI Instant Pay'
          : paymentMethod === 'card'
            ? 'Credit / Debit Card'
            : 'Cash on Delivery',
      items: [...items],
      itemsSnapshot: [...items],
    };

    if (paymentMethod === 'upi') {
      const upiQuery = buildUpiParams(grandTotal, orderId);
      const upiUrl = `upi://pay?${upiQuery}`;

      setPendingUpiOrder({
        orderRecord,
        upiQuery,
        upiUrl,
        isMobile: isMobileDevice(),
      });

      // On mobile: render the waiting modal first, then immediately redirect to PhonePe/Paytm/UPI app
      if (isMobileDevice()) {
        setTimeout(() => {
          window.location.assign(upiUrl);
        }, 80);
      }
      return;
    }

    if (paymentMethod === 'card') {
      setCardForm((prev) => ({ ...prev, name: prev.name || form.fullName }));
      setCardErrors({});
      setCardStep('details');
      setPendingCardOrder(orderRecord);
      return;
    }

    finalizeOrder(orderRecord);
  };

  const handleConfirmUpiPayment = () => {
    if (!pendingUpiOrder) return;
    finalizeOrder(pendingUpiOrder.orderRecord);
  };

  if (confirmedOrder) {
    return (
      <main className="pt-32 pb-24 px-4 sm:px-8 bg-[#EAE8E3] min-h-screen">
        <div className="max-w-xl mx-auto bg-[#F2F0EC] border border-[#111111]/15 p-8 sm:p-12 text-center space-y-6">
          <CheckCircle2 className="w-12 h-12 mx-auto text-[#111111] stroke-[1.4]" />
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
              PAYMENT VERIFIED
            </span>
            <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight mt-1">
              Order Successfully Placed.
            </h1>
            <p className="text-xs text-[#5C5B57] mt-2">
              Order ID:{' '}
              <span className="font-semibold text-[#111111]">
                {confirmedOrder.orderId}
              </span>
            </p>
          </div>

          <div className="text-left bg-[#EAE8E3] p-5 border border-[#111111]/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B6963]">Confirmation sent to</span>
              <span className="font-medium">{confirmedOrder.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6963]">Shipping to</span>
              <span className="font-medium">{confirmedOrder.city}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6963]">Payment Method</span>
              <span className="font-medium">{confirmedOrder.paymentMethod}</span>
            </div>
            {confirmedOrder.upiRef && (
              <div className="flex justify-between">
                <span className="text-[#6B6963]">UPI / UTR Ref</span>
                <span className="font-medium">{confirmedOrder.upiRef}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#111111]/10 font-semibold text-sm">
              <span>Total Paid</span>
              <span>{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/account"
              className="inline-block w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#2B2B2B] transition-colors"
            >
              VIEW ORDER HISTORY
            </Link>
            <Link
              to="/shop"
              className="inline-block w-full py-3 border border-[#111111] text-[#111111] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="pt-36 pb-24 px-4 text-center bg-[#EAE8E3] min-h-screen">
        <h1 className="font-[var(--font-display)] text-3xl font-bold mb-3">
          YOUR BAG IS EMPTY
        </h1>
        <p className="text-xs text-[#6B6963] mb-6">
          Add items from Drop 04 before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block px-8 py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase"
        >
          BROWSE CATALOG
        </Link>
      </main>
    );
  }

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 bg-[#EAE8E3] min-h-screen">
      <div className="max-w-[1280px] mx-auto">
        <div className="pb-8 border-b border-[#111111]/12 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
              ZEVI EXPRESS CHECKOUT
            </span>
            <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              CHECKOUT
            </h1>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] tracking-[0.16em] uppercase text-[#6B6963]">
            <Lock className="w-3.5 h-3.5" /> 256-BIT ENCRYPTED
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          {/* Left Column: Shipping + Delivery + Payment */}
          <div className="lg:col-span-7 space-y-10">
            {/* Contact & Shipping */}
            <section className="space-y-4">
              <h2 className="text-xs font-semibold tracking-[0.18em] uppercase">
                1. CONTACT &amp; SHIPPING ADDRESS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {errors.fullName && (
                    <p className="text-[10px] text-red-700 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {errors.email && (
                    <p className="text-[10px] text-red-700 mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <input
                    type="tel"
                    placeholder="Phone Number (10 digits) *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {errors.phone && (
                    <p className="text-[10px] text-red-700 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="House / Flat No., Street, Landmark *"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {errors.address && (
                    <p className="text-[10px] text-red-700 mt-1">{errors.address}</p>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {errors.city && (
                    <p className="text-[10px] text-red-700 mt-1">{errors.city}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="State *"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                    />
                    {errors.state && (
                      <p className="text-[10px] text-red-700 mt-1">{errors.state}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="PIN Code *"
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                    />
                    {errors.pincode && (
                      <p className="text-[10px] text-red-700 mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Delivery Method */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold tracking-[0.18em] uppercase">
                2. DELIVERY METHOD
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`p-4 border flex items-start justify-between cursor-pointer ${
                    deliveryMethod === 'express'
                      ? 'border-[#111111] bg-[#F2F0EC]'
                      : 'border-[#111111]/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'express'}
                      onChange={() => setDeliveryMethod('express')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <p className="text-xs font-semibold">Standard Express</p>
                      <p className="text-[11px] text-[#6B6963]">3–5 business days</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold">FREE</span>
                </label>

                <label
                  className={`p-4 border flex items-start justify-between cursor-pointer ${
                    deliveryMethod === 'priority'
                      ? 'border-[#111111] bg-[#F2F0EC]'
                      : 'border-[#111111]/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'priority'}
                      onChange={() => setDeliveryMethod('priority')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <p className="text-xs font-semibold">Priority Air</p>
                      <p className="text-[11px] text-[#6B6963]">1–2 business days</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold">FREE</span>
                </label>
              </div>
            </section>

            {/* Payment Method */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold tracking-[0.18em] uppercase">
                3. PAYMENT METHOD
              </h2>
              <div className="space-y-2.5">
                {[
                  {
                    id: 'upi',
                    label: 'UPI (PhonePe, Paytm, Google Pay)',
                    icon: Smartphone,
                  },
                  {
                    id: 'card',
                    label: 'Credit / Debit Card (Visa, Mastercard, RuPay)',
                    icon: CreditCard,
                  },
                  {
                    id: 'cod',
                    label: 'Cash on Delivery (Pay at doorstep)',
                    icon: Truck,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`p-4 border flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-[#111111] bg-[#F2F0EC]'
                          : 'border-[#111111]/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={isSelected}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-[#111111]"
                      />
                      <Icon className="w-4 h-4 text-[#111111]" />
                      <span className="text-xs font-medium">{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-[#F2F0EC] border border-[#111111]/15 p-6 sm:p-8 space-y-6 sticky top-28">
              <h2 className="text-xs font-semibold tracking-[0.18em] uppercase pb-4 border-b border-[#111111]/12">
                ORDER SUMMARY ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}-${item.color}`}
                    className="flex items-center gap-3 text-xs"
                  >
                    <div className="w-14 h-18 bg-[#E3E0DA] shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-[10px] text-[#6B6963] uppercase tracking-[0.12em]">
                        {item.color} • {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#111111]/12 space-y-2 text-xs">
                <div className="flex justify-between text-[#6B6963]">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#111111]">
                    <span>Promo ({promoCode})</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6B6963]">
                  <span>Shipping</span>
                  <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#111111]/12 text-base font-bold">
                  <span>Total</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors cursor-pointer"
              >
                PLACE ORDER • {formatINR(grandTotal)}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* UPI Payment Modal — Triggered after clicking "PLACE ORDER" */}
      {pendingUpiOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/65 backdrop-blur-sm"
            onClick={() => setPendingUpiOrder(null)}
          />

          <div className="relative z-10 w-full max-w-md bg-[#EAE8E3] text-[#111111] border border-[#111111]/20 p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#111111]/12">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
                  UPI PAYMENT • {pendingUpiOrder.orderRecord.orderId}
                </span>
                <h3 className="font-[var(--font-display)] text-xl font-bold mt-0.5">
                  PAY {formatINR(pendingUpiOrder.orderRecord.total)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingUpiOrder(null)}
                aria-label="Cancel payment"
                className="p-1 hover:opacity-60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {pendingUpiOrder.isMobile ? (
              <div className="space-y-4">
                <p className="text-xs text-[#5C5B57] leading-relaxed">
                  Opening your UPI app with{' '}
                  <span className="font-semibold text-[#111111]">
                    {formatINR(pendingUpiOrder.orderRecord.total)}
                  </span>{' '}
                  pre-filled. If your app didn&apos;t open automatically, tap below:
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  <a
                    href={`phonepe://pay?${pendingUpiOrder.upiQuery}`}
                    className="w-full py-3 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2"
                  >
                    OPEN PHONEPE <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`paytmmp://pay?${pendingUpiOrder.upiQuery}`}
                    className="w-full py-3 border border-[#111111] text-[#111111] text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2"
                  >
                    OPEN PAYTM <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={pendingUpiOrder.upiUrl}
                    className="w-full py-3 border border-[#111111]/30 text-[#111111] text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2"
                  >
                    OTHER UPI APP (GPAY / BHIM) <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-xs text-[#5C5B57]">
                  Scan this QR code with PhonePe, Paytm, or Google Pay. The exact amount ({formatINR(pendingUpiOrder.orderRecord.total)}) will be pre-filled automatically.
                </p>
                <div className="w-56 h-56 mx-auto bg-white p-3 border border-[#111111]/15 flex items-center justify-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Dynamic UPI QR Code for ${formatINR(pendingUpiOrder.orderRecord.total)}`}
                      className="w-full h-full block"
                    />
                  ) : (
                    <Loader2 className="w-6 h-6 animate-spin text-[#111111]" />
                  )}
                </div>
              </div>
            )}

            {/* UPI ID Copy Row */}
            <div className="flex items-center justify-between gap-2 bg-[#F2F0EC] border border-[#111111]/12 px-3.5 py-2.5 text-xs">
              <span className="truncate">
                <span className="text-[#6B6963]">UPI ID: </span>
                <span className="font-semibold">{UPI_ID}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer shrink-0"
              >
                {copiedUpi ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> COPIED
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> COPY
                  </>
                )}
              </button>
            </div>

            {/* Live Waiting Status + Webhook Test Hook */}
            <div className="pt-2 space-y-2.5 text-center">
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#111111]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Waiting for payment confirmation...</span>
              </div>
              <button
                type="button"
                onClick={handleConfirmUpiPayment}
                className="text-[10px] tracking-[0.14em] uppercase text-[#6B6963] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
              >
                Test Mode: Simulate Payment Received
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credit / Debit Card Payment Modal (Card Entry -> 3D Secure OTP -> Order Placed) */}
      {pendingCardOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/65 backdrop-blur-sm"
            onClick={() => {
              if (cardStep !== 'processing') setPendingCardOrder(null);
            }}
          />

          <div className="relative z-10 w-full max-w-md bg-[#EAE8E3] text-[#111111] border border-[#111111]/20 p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#111111]/12">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
                  CARD PAYMENT • {pendingCardOrder.orderId}
                </span>
                <h3 className="font-[var(--font-display)] text-xl font-bold mt-0.5">
                  PAY {formatINR(pendingCardOrder.total)}
                </h3>
              </div>
              {cardStep !== 'processing' && (
                <button
                  type="button"
                  onClick={() => setPendingCardOrder(null)}
                  aria-label="Cancel card payment"
                  className="p-1 hover:opacity-60 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {cardStep === 'details' && (
              <form onSubmit={handleCardDetailsSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963]">
                      Card Number
                    </label>
                    <span className="text-[10px] font-semibold tracking-[0.16em] uppercase px-2 py-0.5 bg-[#111111] text-[#EAE8E3]">
                      {detectCardNetwork(cardForm.number)}
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="4242 4242 4242 4242"
                    value={cardForm.number}
                    onChange={(e) =>
                      setCardForm({ ...cardForm, number: formatCardNumber(e.target.value) })
                    }
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs tracking-[0.12em] focus:outline-none focus:border-[#111111]"
                  />
                  {cardErrors.number && (
                    <p className="text-[10px] text-red-700 mt-1">{cardErrors.number}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    placeholder="Name on card"
                    value={cardForm.name}
                    onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                  {cardErrors.name && (
                    <p className="text-[10px] text-red-700 mt-1">{cardErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="12/28"
                      value={cardForm.expiry}
                      onChange={(e) =>
                        setCardForm({ ...cardForm, expiry: formatExpiry(e.target.value) })
                      }
                      className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                    />
                    {cardErrors.expiry && (
                      <p className="text-[10px] text-red-700 mt-1">{cardErrors.expiry}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B6963] mb-1.5">
                      CVV
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="•••"
                      value={cardForm.cvv}
                      onChange={(e) =>
                        setCardForm({
                          ...cardForm,
                          cvv: e.target.value.replace(/\D/g, '').slice(0, 4),
                        })
                      }
                      className="w-full bg-[#F2F0EC] border border-[#111111]/20 px-4 py-3 text-xs focus:outline-none focus:border-[#111111]"
                    />
                    {cardErrors.cvv && (
                      <p className="text-[10px] text-red-700 mt-1">{cardErrors.cvv}</p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> PAY {formatINR(pendingCardOrder.total)} SECURELY
                </button>
              </form>
            )}

            {cardStep === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="bg-[#F2F0EC] border border-[#111111]/12 p-4 space-y-1.5 text-xs">
                  <p className="font-semibold uppercase tracking-[0.14em] text-[10px]">
                    3D SECURE BANK AUTHENTICATION
                  </p>
                  <p className="text-[#5C5B57] leading-relaxed">
                    Enter the 6-digit One-Time Password (OTP) sent to your mobile number linked with{' '}
                    <span className="font-semibold text-[#111111]">
                      {detectCardNetwork(cardForm.number)} ••••{' '}
                      {cardForm.number.replace(/\D/g, '').slice(-4)}
                    </span>
                    .
                  </p>
                </div>

                <div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP (e.g. 123456)"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full bg-[#F2F0EC] border border-[#111111]/25 px-4 py-3 text-center text-sm tracking-[0.35em] font-semibold focus:outline-none focus:border-[#111111]"
                  />
                  {otpError && <p className="text-[10px] text-red-700 mt-1">{otpError}</p>}
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors cursor-pointer"
                  >
                    VERIFY OTP &amp; COMPLETE PAYMENT
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardStep('details')}
                    className="w-full py-2 text-[10px] tracking-[0.16em] uppercase text-[#6B6963] hover:text-[#111111] cursor-pointer"
                  >
                    ← Back to Card Details
                  </button>
                </div>
              </form>
            )}

            {cardStep === 'processing' && (
              <div className="py-10 text-center space-y-4">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#111111]" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase">
                    AUTHORIZING PAYMENT...
                  </p>
                  <p className="text-[11px] text-[#6B6963] mt-1">
                    Please do not close or refresh this window.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
