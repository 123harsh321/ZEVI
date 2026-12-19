import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discount,
    shipping,
    total,
    promoCode,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeItem,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const navigate = useNavigate();
  const [codeInput, setCodeInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
  const progressPct = Math.min(100, Math.round(((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    const res = applyPromoCode(codeInput);
    setPromoFeedback(res);
    if (res.valid) setCodeInput('');
  };

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
        onClick={() => setIsDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#EAE8E3] text-[#111111] h-full flex flex-col border-l border-[#111111]/15 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#111111]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4" />
            <span className="text-xs font-semibold tracking-[0.18em] uppercase">
              YOUR BAG ({itemCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close bag"
            className="p-1 hover:opacity-60 transition-opacity cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3.5 bg-[#E3E0DA] border-b border-[#111111]/10">
          <p className="text-[11px] tracking-[0.06em] text-[#111111] mb-2">
            {remainingForFreeShipping === 0 && subtotal > 0 ? (
              <span className="font-medium">
                You&apos;ve unlocked <span className="underline">FREE EXPRESS SHIPPING</span>.
              </span>
            ) : (
              <span>
                Add <span className="font-semibold">{formatINR(remainingForFreeShipping)}</span> more for{' '}
                <span className="font-medium">Free Express Shipping</span>
              </span>
            )}
          </p>
          <div className="w-full h-1 bg-[#111111]/12 overflow-hidden">
            <div
              className="h-full bg-[#111111] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 stroke-[1.2] text-[#6B6963] mb-4" />
              <p className="text-sm font-medium tracking-[0.12em] uppercase mb-2">
                Your bag is empty
              </p>
              <p className="text-xs text-[#6B6963] max-w-[240px] mb-6">
                Explore Drop 04 heavyweight tees, hoodies, and tailored silhouettes.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsDrawerOpen(false)}
                className="px-7 py-3 bg-[#111111] text-[#EAE8E3] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#2B2B2B] transition-colors"
              >
                SHOP NEW ARRIVALS
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.color}`}
                className="flex gap-4 pb-5 border-b border-[#111111]/10"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-20 h-26 bg-[#E3E0DA] shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsDrawerOpen(false)}
                        className="text-xs font-medium tracking-[0.04em] hover:underline truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.size, item.color)}
                        aria-label="Remove item"
                        className="text-[#6B6963] hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] tracking-[0.12em] uppercase text-[#6B6963] mt-1">
                      {item.color} • SIZE {item.size}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#111111]/20">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.size, item.color, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.size, item.color, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-xs font-medium">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="px-6 py-5 bg-[#F2F0EC] border-t border-[#111111]/12 space-y-4">
            {/* Promo Code */}
            <div>
              {promoCode ? (
                <div className="flex items-center justify-between px-3 py-2 bg-[#E3E0DA] text-[11px]">
                  <span className="flex items-center gap-1.5 font-medium tracking-[0.1em]">
                    <Tag className="w-3.5 h-3.5" /> {promoCode} APPLIED
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                    className="text-[10px] uppercase tracking-[0.14em] underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Promo code (try ZEVI10)"
                    className="flex-1 bg-transparent border border-[#111111]/25 px-3 py-2 text-xs placeholder:text-[#6B6963] focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 border border-[#111111] text-[10px] font-medium tracking-[0.16em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                  >
                    APPLY
                  </button>
                </form>
              )}
              {promoFeedback && (
                <p
                  className={`text-[10px] mt-1.5 ${
                    promoFeedback.valid ? 'text-[#111111]' : 'text-red-700'
                  }`}
                >
                  {promoFeedback.message}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B6963]">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#111111]">
                  <span>Discount ({promoCode})</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B6963]">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#111111]/12 text-sm font-semibold">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors cursor-pointer"
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
