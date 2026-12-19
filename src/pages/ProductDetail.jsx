import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { setIsSizeGuideOpen, showToast } = useShop();

  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState('fabric');

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImage(0);
    setSelectedColorIdx(0);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
  }, [product]);

  const isSoldOut = product.stock === 0 || product.badge === 'SOLD OUT';
  const wishlisted = isWishlisted(product.id);
  const selectedColor = product.colors[selectedColorIdx]?.name;

  const handleAddToBag = () => {
    if (isSoldOut) return;
    addToCart(product, selectedSize, selectedColor, 1, true);
    showToast(`Added ${product.name} (${selectedSize}) to bag`);
  };

  const handleBuyNow = () => {
    if (isSoldOut) return;
    addToCart(product, selectedSize, selectedColor, 1, false);
    navigate('/checkout');
  };

  const accordions = [
    {
      id: 'fabric',
      title: 'FABRIC & GSM DETAILS',
      content: `${product.gsm}. ${product.fabricDetails}`,
    },
    {
      id: 'care',
      title: 'CARE INSTRUCTIONS',
      content: product.careInstructions,
    },
    {
      id: 'shipping',
      title: 'SHIPPING & 7-DAY EXCHANGES',
      content:
        'Complimentary express shipping on prepaid orders above ₹2,999. Dispatched within 24 hours from our Mumbai studio. Easy 7-day size exchanges and returns.',
    },
  ];

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 bg-[#EAE8E3] min-h-screen">
      <div className="max-w-[1440px] mx-auto">
        {/* Breadcrumb */}
        <nav className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963] mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-[#111111]">
            HOME
          </Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-[#111111]">
            {product.categoryLabel}
          </Link>
          <span>/</span>
          <span className="text-[#111111] font-medium">{product.name}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-16 sm:w-20 aspect-[3/4] overflow-hidden border bg-[#E3E0DA] shrink-0 cursor-pointer ${
                    activeImage === i
                      ? 'border-[#111111]'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="flex-1 aspect-[3/4] bg-[#E3E0DA] overflow-hidden relative">
              <img
                src={product.images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 px-2.5 py-1 bg-[#111111] text-[#EAE8E3] text-[10px] font-semibold tracking-[0.18em] uppercase">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {/* Right: Purchase Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="pb-5 border-b border-[#111111]/12">
              <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
                <span>{product.categoryLabel}</span>
                <span className="flex items-center gap-1 text-[#111111]">
                  <Star className="w-3.5 h-3.5 fill-[#111111]" />
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight mt-2">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-3">
                <span className="text-xl font-semibold">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-sm text-[#6B6963] line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
                <span className="text-[10px] tracking-[0.14em] uppercase text-[#6B6963]">
                  Inclusive of all taxes
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#5C5B57] leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Fit & Stock Callout */}
            <div className="flex items-center justify-between text-[11px] bg-[#E3E0DA] px-4 py-2.5">
              <span className="font-medium">{product.fit}</span>
              <span className="text-[#6B6963]">
                {isSoldOut ? 'Out of stock' : `${product.stock} pieces left`}
              </span>
            </div>

            {/* Color Selector */}
            <div>
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6B6963] block mb-2.5">
                COLOR: <span className="text-[#111111]">{selectedColor}</span>
              </span>
              <div className="flex items-center gap-3">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    className={`w-7 h-7 rounded-full border cursor-pointer ${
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
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6B6963]">
                  SIZE: <span className="text-[#111111]">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" /> SIZE GUIDE
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 text-xs font-medium border transition-colors cursor-pointer ${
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

            {/* CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={handleAddToBag}
                  className="flex-1 py-4 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#262626] transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isSoldOut ? 'SOLD OUT' : 'ADD TO BAG'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleWishlist(product.id);
                    showToast(
                      wishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
                    );
                  }}
                  aria-label="Toggle wishlist"
                  className="w-13 border border-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {!isSoldOut && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 border border-[#111111] text-[#111111] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
                >
                  BUY NOW — EXPRESS CHECKOUT
                </button>
              )}
            </div>

            {/* Trust Micro-bar */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-[#6B6963]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#111111]" />
                <span>Free prepaid shipping ₹2,999+</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#111111]" />
                <span>7-day easy size exchanges</span>
              </div>
            </div>

            {/* Collapsible Accordions */}
            <div className="pt-4 border-t border-[#111111]/12 divide-y divide-[#111111]/12">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-xs text-[#5C5B57] leading-relaxed">
                        {acc.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* You May Also Like */}
        {related.length > 0 && (
          <section className="mt-24 pt-14 border-t border-[#111111]/12">
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight mb-8">
              YOU MAY ALSO LIKE
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
