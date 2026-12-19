import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';

export default function WishlistDrawer() {
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isWishlistOpen, setIsWishlistOpen, showToast } = useShop();

  if (!isWishlistOpen) return null;

  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
        onClick={() => setIsWishlistOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#EAE8E3] text-[#111111] h-full flex flex-col border-l border-[#111111]/15 shadow-2xl">
        <div className="px-6 py-5 border-b border-[#111111]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4" />
            <span className="text-xs font-semibold tracking-[0.18em] uppercase">
              WISHLIST ({savedProducts.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 stroke-[1.2] text-[#6B6963] mb-4" />
              <p className="text-sm font-medium tracking-[0.12em] uppercase mb-2">
                No saved items yet
              </p>
              <p className="text-xs text-[#6B6963] max-w-[240px] mb-6">
                Tap the heart icon on any ZEVI piece to save it here for later.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsWishlistOpen(false)}
                className="px-7 py-3 bg-[#111111] text-[#EAE8E3] text-[11px] font-medium tracking-[0.18em] uppercase"
              >
                EXPLORE CATALOG
              </Link>
            </div>
          ) : (
            savedProducts.map((product) => {
              const isSoldOut = product.stock === 0;
              return (
                <div
                  key={product.id}
                  className="flex gap-4 pb-5 border-b border-[#111111]/10"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setIsWishlistOpen(false)}
                    className="w-20 h-26 bg-[#E3E0DA] shrink-0 overflow-hidden"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={() => setIsWishlistOpen(false)}
                          className="text-xs font-medium hover:underline"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="text-[10px] uppercase tracking-[0.12em] text-[#6B6963] hover:text-[#111111] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="text-xs font-medium mt-1">
                        {formatINR(product.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => {
                        addToCart(product, 'M', product.colors[0]?.name, 1, true);
                        setIsWishlistOpen(false);
                        showToast(`Moved ${product.name} (M) to bag`);
                      }}
                      className="mt-3 w-full py-2 bg-[#111111] text-[#EAE8E3] text-[10px] font-medium tracking-[0.16em] uppercase flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {isSoldOut ? 'SOLD OUT' : 'MOVE TO BAG (M)'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
