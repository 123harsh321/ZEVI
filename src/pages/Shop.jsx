import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, PRODUCTS } from '../data/products';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-3000', label: 'Under ₹3,000', min: 0, max: 2999 },
  { id: '3000-5000', label: '₹3,000 – ₹5,000', min: 3000, max: 5000 },
  { id: 'above-5000', label: '₹5,000+', min: 5001, max: Infinity },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialFilter = searchParams.get('filter') || '';

  const [category, setCategory] = useState(initialCategory);
  const [selectedSize, setSelectedSize] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onlyNew, setOnlyNew] = useState(initialFilter === 'new');
  const [sortBy, setSortBy] = useState('newest');
  const [keyword, setKeyword] = useState(initialQuery);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setKeyword(searchParams.get('q') || '');
    setOnlyNew(searchParams.get('filter') === 'new');
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setCategory('all');
    setSelectedSize('');
    setPriceRange('all');
    setInStockOnly(false);
    setOnlyNew(false);
    setKeyword('');
    setSortBy('newest');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const rangeObj = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];
    const q = keyword.trim().toLowerCase();

    const list = PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (onlyNew && !p.isNew) return false;
      if (selectedSize && !p.sizes.includes(selectedSize)) return false;
      if (inStockOnly && p.stock === 0) return false;
      if (p.price < rangeObj.min || p.price > rangeObj.max) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.categoryLabel.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'bestsellers')
      return [...list].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    return [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
  }, [category, onlyNew, selectedSize, inStockOnly, priceRange, keyword, sortBy]);

  const FilterPanel = () => (
    <div className="space-y-8">
      {/* Keyword Search */}
      <div>
        <label className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963] block mb-2.5">
          KEYWORD SEARCH
        </label>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Filter by name or GSM..."
          className="w-full bg-transparent border border-[#111111]/25 px-3 py-2 text-xs placeholder:text-[#6B6963] focus:outline-none focus:border-[#111111]"
        />
      </div>

      {/* Size */}
      <div>
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963] block mb-2.5">
          SIZE
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {ALL_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedSize((prev) => (prev === s ? '' : s))}
              className={`h-8 text-[11px] font-medium border transition-colors cursor-pointer ${
                selectedSize === s
                  ? 'bg-[#111111] text-[#EAE8E3] border-[#111111]'
                  : 'border-[#111111]/20 hover:border-[#111111]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963] block mb-2.5">
          PRICE RANGE
        </span>
        <div className="space-y-2">
          {PRICE_RANGES.map((range) => (
            <label
              key={range.id}
              className="flex items-center gap-2.5 text-xs cursor-pointer"
            >
              <input
                type="radio"
                name="priceRange"
                checked={priceRange === range.id}
                onChange={() => setPriceRange(range.id)}
                className="accent-[#111111]"
              />
              <span>{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-3 pt-2 border-t border-[#111111]/10">
        <label className="flex items-center justify-between text-xs cursor-pointer">
          <span>New Arrivals Only</span>
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => setOnlyNew(e.target.checked)}
            className="accent-[#111111]"
          />
        </label>
        <label className="flex items-center justify-between text-xs cursor-pointer">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#111111]"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 border border-[#111111]/30 text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-[#EAE8E3] transition-colors cursor-pointer"
      >
        RESET ALL FILTERS
      </button>
    </div>
  );

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 min-h-screen bg-[#EAE8E3]">
      <div className="max-w-[1440px] mx-auto">
        {/* Page Header */}
        <div className="pb-8 border-b border-[#111111]/12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
              ZEVI ARCHIVE • DROP 04
            </span>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight mt-1">
              {CATEGORIES.find((c) => c.id === category)?.name || 'SHOP ALL'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111] text-[10px] font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> FILTERS
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-[0.16em] uppercase text-[#6B6963]">
                SORT:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border border-[#111111]/25 px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#111111] cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="bestsellers">Bestsellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-5 border-b border-[#111111]/10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 text-[10px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap border transition-colors cursor-pointer ${
                category === cat.id
                  ? 'bg-[#111111] text-[#EAE8E3] border-[#111111]'
                  : 'border-[#111111]/20 text-[#111111] hover:border-[#111111]'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-[#6B6963] shrink-0 pl-4">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>

        {/* Main Content: Sidebar + Grid */}
        <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="hidden lg:block lg:col-span-3">
            <FilterPanel />
          </aside>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center border border-[#111111]/12 bg-[#F2F0EC]">
                <p className="text-sm font-medium tracking-[0.14em] uppercase mb-2">
                  No articles match your filters
                </p>
                <p className="text-xs text-[#6B6963] mb-6">
                  Try clearing your size, price, or keyword filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-3 bg-[#111111] text-[#EAE8E3] text-[10px] font-semibold tracking-[0.18em] uppercase cursor-pointer"
                >
                  CLEAR FILTERS
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-start lg:hidden">
          <div
            className="fixed inset-0 bg-[#111111]/50"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[#EAE8E3] h-full p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#111111]/12">
              <span className="text-xs font-semibold tracking-[0.18em] uppercase">
                FILTERS
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </main>
  );
}
