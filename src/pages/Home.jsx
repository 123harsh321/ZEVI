import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Instagram,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import HeroScrollVideo from '../components/HeroScrollVideo';
import ProductCard from '../components/ProductCard';
import {
  CUSTOMER_REVIEWS,
  PRODUCTS,
} from '../data/products';

const CUSTOM_COLLECTIONS = [
  {
    id: 'tanjiro',
    name: 'Demon Slayer — Tanjiro Tee',
    description:
      'Customized 280 GSM oversized tee featuring Tanjiro Kamado Water Breathing anime back & chest print.',
    image: '/images/tanjiro-tee.jpg',
    to: '/shop?q=Tanjiro',
    cta: 'SHOP TANJIRO',
  },
  {
    id: 'spiderman',
    name: 'Spider-Man Custom Tee',
    description:
      'Washed charcoal-black heavyweight tee with customized distressed Spider-Man web & emblem print.',
    image: '/images/spiderman-tee.jpg',
    to: '/shop?q=Spider-Man',
    cta: 'SHOP SPIDER-MAN',
  },
  {
    id: 'gojo',
    name: 'Jujutsu Kaisen — Gojo Tee',
    description:
      'Alabaster bone boxy tee printed with monochrome Gojo Satoru Domain Expansion artwork.',
    image: '/images/gojo-tee.jpg',
    to: '/shop?q=Gojo',
    cta: 'SHOP GOJO',
  },
  {
    id: 'ronin',
    name: 'Neo-Tokyo Ronin Custom Tee',
    description:
      'Jet-black studio tee featuring custom cyberpunk samurai illustration & crimson Japanese kanji.',
    image: '/images/ronin-tee.jpg',
    to: '/shop?q=Ronin',
    cta: 'SHOP RONIN',
  },
];

const VALUE_PROPS = [
  {
    icon: Truck,
    title: 'FAST DELIVERY',
    subtitle: 'Dispatch within 24 hours pan-India',
  },
  {
    icon: RefreshCw,
    title: 'EASY RETURNS',
    subtitle: 'Hassle-free exchanges within 7 days',
  },
  {
    icon: Sparkles,
    title: 'QUALITY ASSURED',
    subtitle: 'Custom-milled 280–480 GSM fabrics',
  },
  {
    icon: ShieldCheck,
    title: 'SECURE PAYMENT',
    subtitle: 'UPI, Cards & Cash on Delivery',
  },
];

const COMMUNITY_GALLERY = [
  '/images/community-1.jpg',
  '/images/community-2.jpg',
  'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
];

export default function Home() {
  const newArrivals = PRODUCTS.filter((p) => p.isNew).slice(0, 8);

  return (
    <main className="bg-[#EAE8E3] text-[#111111]">
      {/* 1. CRITICAL HERO SECTION — SCROLL-SCRUBBED VIDEO */}
      <HeroScrollVideo />

      {/* 2. FEATURED COLLECTIONS — CUSTOMIZED PRINTED T-SHIRTS */}
      <section id="collections" className="bg-[#111111] text-[#EAE8E3] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#EAE8E3]/12">
            <div>
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#EAE8E3]/55">
                CUSTOMIZED PRINTED T-SHIRTS
              </span>
              <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                FEATURED COLLECTIONS
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-[11px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-75 transition-opacity"
            >
              VIEW ALL CUSTOM TEES
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CUSTOM_COLLECTIONS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="group flex flex-col border border-[#EAE8E3]/12 bg-[#171717] hover:border-[#EAE8E3]/40 transition-colors"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#222222]">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold tracking-[0.06em] uppercase">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#EAE8E3]/65 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EAE8E3] group-hover:gap-3 transition-all">
                    {item.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BEST SELLING CAMPAIGN BANNER */}
      <section className="bg-[#DDDAD3] border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 px-6 sm:px-12 lg:px-16 py-16 lg:py-24 space-y-6">
            <h2 className="font-[var(--font-display)] text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[0.95] text-[#111111]">
              BEST
              <br />
              SELLING.
            </h2>
            <div className="pt-2">
              <Link
                to="/product/zevi-avengers-endgame-custom-tee"
                className="inline-flex items-center gap-3 px-8 py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#2B2B2B] transition-colors"
              >
                EXPLORE COLLECTION <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 h-[420px] sm:h-[540px] overflow-hidden bg-[#CFCCC4]">
            <img
              src="/images/avengers-bestseller.jpg"
              alt="ZEVI Best Selling Avengers Endgame Custom Tee"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 5. VALUE PROPOSITIONS STRIP (matches reference 4-column icon bar) */}
      <section className="bg-[#EAE8E3] border-b border-[#111111]/10 py-10 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <Icon className="w-6 h-6 stroke-[1.5] text-[#111111] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#6B6963] mt-0.5">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. NEW ARRIVALS / BEST OF ZEVI PRODUCT GRID (4 cols desktop, 2 cols mobile) */}
      <section className="py-16 sm:py-24 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
                LATEST ARTICLES
              </span>
              <h2 className="font-[var(--font-display)] text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                BEST OF ZEVI
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-[11px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-65 transition-opacity"
            >
              VIEW ALL
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. VERIFIED REVIEWS & COMMUNITY INSTAGRAM STRIP */}
      <section className="py-16 sm:py-24 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto space-y-16">
          {/* Reviews */}
          <div>
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
                  VERIFIED CLIENTS
                </span>
                <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  WORN BY THE COMMUNITY
                </h2>
              </div>
              <span className="hidden sm:block text-xs text-[#6B6963]">
                4.9 / 5.0 Average across 840+ orders
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CUSTOMER_REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 sm:p-8 bg-[#F2F0EC] border border-[#111111]/10 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#111111] text-[#111111]"
                        />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#111111]">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#111111]/10 flex items-center justify-between text-[11px]">
                    <div>
                      <span className="font-semibold">{rev.author}</span>
                      <span className="text-[#6B6963]"> • {rev.city}</span>
                    </div>
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#6B6963]">
                      {rev.product}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instagram Strip */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4" />
                <span className="text-xs font-semibold tracking-[0.18em] uppercase">
                  @WEAR_ZEVI
                </span>
              </div>
              <span className="text-[10px] tracking-[0.18em] uppercase text-[#6B6963]">
                TAG US TO BE FEATURED
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
              {COMMUNITY_GALLERY.map((src, i) => (
                <a
                  key={i}
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="aspect-square overflow-hidden bg-[#E3E0DA] group"
                >
                  <img
                    src={src}
                    alt={`ZEVI community look ${i + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
