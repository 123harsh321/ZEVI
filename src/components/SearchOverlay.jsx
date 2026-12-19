import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';

export default function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen } = useShop();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.gsm.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div
        className="fixed inset-0 bg-[#111111]/55 backdrop-blur-sm"
        onClick={() => setIsSearchOpen(false)}
      />

      <div className="relative z-10 bg-[#EAE8E3] border-b border-[#111111]/15 shadow-2xl px-4 sm:px-8 py-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-center gap-4 border-b border-[#111111] pb-3">
            <Search className="w-5 h-5 text-[#111111]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oversized tees, 480 GSM hoodies, wide trousers..."
              className="flex-1 bg-transparent text-sm sm:text-base text-[#111111] placeholder:text-[#6B6963] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              aria-label="Close search"
              className="p-1 hover:opacity-60 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
                {query.trim() ? `RESULTS (${results.length})` : 'TRENDING IN DROP 04'}
              </span>
              <Link
                to={query.trim() ? `/shop?q=${encodeURIComponent(query)}` : '/shop'}
                onClick={() => setIsSearchOpen(false)}
                className="text-[10px] font-medium tracking-[0.18em] uppercase underline underline-offset-4"
              >
                VIEW ALL IN SHOP
              </Link>
            </div>

            {results.length === 0 ? (
              <p className="py-8 text-xs text-[#6B6963]">
                No pieces found matching &ldquo;{query}&rdquo;. Try searching &ldquo;Hoodie&rdquo;, &ldquo;Tee&rdquo;, or &ldquo;Cargo&rdquo;.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {results.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="group flex flex-col gap-2"
                  >
                    <div className="aspect-[3/4] bg-[#E3E0DA] overflow-hidden">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium truncate">{product.name}</span>
                      <span className="shrink-0">{formatINR(product.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
