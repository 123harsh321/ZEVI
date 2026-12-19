import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { LOOKBOOK_ITEMS, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { formatINR } from '../utils/format';

export default function Lookbook() {
  const { addToCart } = useCart();
  const { showToast } = useShop();

  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 bg-[#EAE8E3] min-h-screen">
      <div className="max-w-[1440px] mx-auto">
        <div className="pb-10 border-b border-[#111111]/12">
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
            EDITORIAL ARCHIVE • DROP 04
          </span>
          <h1 className="font-[var(--font-display)] text-4xl sm:text-6xl font-bold tracking-tight mt-2">
            ZEVI LOOKBOOK
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5B57] max-w-xl mt-3 leading-relaxed">
            Monochrome proportions, heavyweight drape, and functional tailoring photographed in natural studio light. Shop individual pieces directly from each look.
          </p>
        </div>

        <div className="pt-12 space-y-20">
          {LOOKBOOK_ITEMS.map((look, index) => {
            const lookProducts = PRODUCTS.filter((p) =>
              look.productIds.includes(p.id)
            );
            const reverse = index % 2 === 1;

            return (
              <section
                key={look.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div
                  className={`lg:col-span-6 aspect-[3/4] bg-[#E3E0DA] overflow-hidden ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <img
                    src={look.image}
                    alt={look.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div
                  className={`lg:col-span-6 space-y-6 ${
                    reverse ? 'lg:order-1' : ''
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
                      {look.subtitle}
                    </span>
                    <h2 className="font-[var(--font-display)] text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                      {look.title}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
                      FEATURED IN THIS LOOK
                    </p>
                    {lookProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-4 p-3 bg-[#F2F0EC] border border-[#111111]/10"
                      >
                        <Link
                          to={`/product/${product.slug}`}
                          className="w-16 h-20 bg-[#E3E0DA] shrink-0 overflow-hidden"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-xs sm:text-sm font-medium hover:underline block truncate"
                          >
                            {product.name}
                          </Link>
                          <p className="text-[11px] text-[#6B6963] mt-0.5">
                            {product.gsm}
                          </p>
                          <p className="text-xs font-semibold mt-1">
                            {formatINR(product.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product, 'M', product.colors[0]?.name, 1, true);
                            showToast(`Added ${product.name} (M) to bag`);
                          }}
                          className="px-4 py-2.5 bg-[#111111] text-[#EAE8E3] text-[10px] font-semibold tracking-[0.16em] uppercase flex items-center gap-1.5 hover:bg-[#2B2B2B] transition-colors cursor-pointer shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> ADD (M)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
