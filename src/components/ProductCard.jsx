import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { setQuickViewProduct, showToast } = useShop();

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const isSoldOut = product.stock === 0 || product.badge === 'SOLD OUT';
  const primaryImg = product.images[0];
  const secondaryImg = product.images[1] || product.images[0];

  const handleQuickAdd = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut) return;
    const colorName = product.colors[selectedColorIdx]?.name;
    addToCart(product, size, colorName, 1, true);
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      wishlisted ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`
    );
  };

  return (
    <div
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Frame */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#E3E0DA]"
      >
        <img
          src={hovered ? secondaryImg : primaryImg}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-[1.03] ${
            isSoldOut ? 'opacity-65 grayscale-[30%]' : ''
          }`}
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.18em] uppercase ${
                product.badge === 'SOLD OUT'
                  ? 'bg-[#6B6963] text-[#F2F0EC]'
                  : 'bg-[#111111] text-[#EAE8E3]'
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        {/* Top Right Actions: Wishlist + Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="w-8 h-8 flex items-center justify-center bg-[#EAE8E3]/90 backdrop-blur-sm text-[#111111] hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label="Quick view"
            className="w-8 h-8 flex items-center justify-center bg-[#EAE8E3]/90 backdrop-blur-sm text-[#111111] opacity-0 group-hover:opacity-100 hover:bg-[#111111] hover:text-[#EAE8E3] transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Slide-Up Quick-Add Size Bar */}
        {!isSoldOut ? (
          <div className="absolute inset-x-0 bottom-0 bg-[#EAE8E3]/95 backdrop-blur-md border-t border-[#111111]/12 px-3 py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-medium tracking-[0.18em] uppercase text-[#6B6963]">
                QUICK ADD
              </span>
              <span className="text-[9px] tracking-[0.12em] text-[#6B6963]">
                {product.gsm.split(' ')[0]} GSM
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => handleQuickAdd(e, size)}
                  className="h-7 text-[10px] font-medium tracking-[0.1em] border border-[#111111]/20 bg-transparent hover:bg-[#111111] hover:text-[#EAE8E3] hover:border-[#111111] transition-colors cursor-pointer"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="absolute inset-x-0 bottom-0 bg-[#111111]/85 text-[#EAE8E3] py-2 text-center text-[10px] tracking-[0.2em] uppercase">
            SOLD OUT — RESTOCKING
          </div>
        )}
      </Link>

      {/* Product Meta */}
      <div className="pt-3 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product.slug}`}
            className="text-xs sm:text-[13px] font-medium tracking-[0.04em] text-[#111111] hover:opacity-70 transition-opacity line-clamp-1"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            {product.compareAtPrice && (
              <span className="text-[11px] text-[#6B6963] line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            <span className="text-xs sm:text-[13px] font-medium text-[#111111]">
              {formatINR(product.price)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.12em] uppercase text-[#6B6963]">
            {product.categoryLabel}
          </span>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                title={color.name}
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-3 h-3 rounded-full border transition-transform cursor-pointer ${
                  selectedColorIdx === idx
                    ? 'border-[#111111] scale-110 ring-1 ring-[#111111] ring-offset-1 ring-offset-[#EAE8E3]'
                    : 'border-[#111111]/25'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
