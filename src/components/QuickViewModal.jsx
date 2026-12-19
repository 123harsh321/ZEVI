import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ruler, Star, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, setIsSizeGuideOpen, showToast } = useShop();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes.includes('M') ? 'M' : quickViewProduct.sizes[0]);
      setSelectedColorIdx(0);
      setActiveImageIdx(0);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isSoldOut = quickViewProduct.stock === 0 || quickViewProduct.badge === 'SOLD OUT';
  const selectedColor = quickViewProduct.colors[selectedColorIdx]?.name;

  const handleAdd = () => {
    if (isSoldOut) return;
    addToCart(quickViewProduct, selectedSize, selectedColor, 1, true);
    showToast(`Added ${quickViewProduct.name} (${selectedSize}) to bag`);
    setQuickViewProduct(null);
  };

  const handleBuyNow = () => {
    if (isSoldOut) return;
    addToCart(quickViewProduct, selectedSize, selectedColor, 1, false);
    setQuickViewProduct(null);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#111111]/60 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[#EAE8E3] text-[#111111] border border-[#111111]/15 grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-8 h-8 bg-[#EAE8E3]/90 flex items-center justify-center hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Image Gallery */}
        <div className="bg-[#E3E0DA] flex flex-col">
          <div className="aspect-[3/4] w-full overflow-hidden">
            <img
              src={quickViewProduct.images[activeImageIdx]}
              alt={quickViewProduct.name}
              className="w-full h-full object-cover"
            />
          </div>
          {quickViewProduct.images.length > 1 && (
            <div className="flex gap-2 p-3 bg-[#E3E0DA]">
              {quickViewProduct.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`w-14 h-16 overflow-hidden border cursor-pointer ${
                    activeImageIdx === i ? 'border-[#111111]' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#6B6963]">
                {quickViewProduct.categoryLabel}
              </span>
              <h3 className="font-[var(--font-display)] text-2xl font-bold tracking-tight mt-1">
                {quickViewProduct.name}
              </h3>
              <div className="flex items-center justify-between mt-2">
                <span className="text-base font-semibold">
                  {formatINR(quickViewProduct.price)}
                </span>
                <span className="flex items-center gap-1 text-xs text-[#6B6963]">
                  <Star className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                  {quickViewProduct.rating} ({quickViewProduct.reviewCount})
                </span>
              </div>
            </div>

            <p className="text-xs text-[#6B6963] leading-relaxed">
              {quickViewProduct.shortDescription}
            </p>

            {/* Color Selector */}
            <div>
              <span className="text-[10px] tracking-[0.16em] uppercase text-[#6B6963] block mb-2">
                COLOR: <span className="text-[#111111] font-medium">{selectedColor}</span>
              </span>
              <div className="flex items-center gap-2.5">
                {quickViewProduct.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    className={`w-6 h-6 rounded-full border cursor-pointer ${
                      selectedColorIdx === idx
                        ? 'border-[#111111] ring-1 ring-[#111111] ring-offset-2 ring-offset-[#EAE8E3]'
                        : 'border-[#111111]/25'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] tracking-[0.16em] uppercase text-[#6B6963]">
                  SELECT SIZE
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3 h-3" /> Size Guide
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {quickViewProduct.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-9 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#111111] text-[#EAE8E3] border-[#111111]'
                        : 'border-[#111111]/20 hover:border-[#111111]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAdd}
              className="w-full py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors disabled:opacity-40 cursor-pointer"
            >
              {isSoldOut ? 'SOLD OUT' : 'ADD TO BAG'}
            </button>
            {!isSoldOut && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3 border border-[#111111] text-[#111111] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
              >
                BUY NOW
              </button>
            )}
            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-[10px] tracking-[0.18em] uppercase text-[#6B6963] hover:text-[#111111] pt-1 underline underline-offset-4"
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
