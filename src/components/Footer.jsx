import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { setIsSizeGuideOpen } = useShop();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#111111] text-[#EAE8E3] pt-16 pb-10 px-4 sm:px-8 border-t border-[#EAE8E3]/10">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#EAE8E3]/12">
          {/* Brand + Newsletter */}
          <div className="md:col-span-5 space-y-5">
            <Link
              to="/"
              className="font-[var(--font-display)] text-3xl font-bold tracking-[0.16em] uppercase inline-block"
            >
              ZEVI
            </Link>
            <p className="text-xs text-[#EAE8E3]/70 leading-relaxed max-w-sm">
              Engineered Fit. Everyday Statement. Architectural streetwear crafted in small batches from heavyweight organic textiles.
            </p>

            <div className="pt-2">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#EAE8E3]/60 mb-3">
                JOIN THE PRIVATE ARCHIVE — EARLY ACCESS TO DROPS
              </p>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 px-4 py-3 border border-[#EAE8E3]/25 text-xs text-[#EAE8E3]">
                  <Check className="w-4 h-4" />
                  <span>You&apos;re on the list. Use code ZEVI10 for 10% off your first order.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex max-w-sm">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-transparent border border-[#EAE8E3]/25 px-3.5 py-2.5 text-xs text-[#EAE8E3] placeholder:text-[#EAE8E3]/40 focus:outline-none focus:border-[#EAE8E3]"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="px-4 py-2.5 bg-[#EAE8E3] text-[#111111] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-white transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    JOIN <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EAE8E3]/50">
              SHOP
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EAE8E3]/80">
              <li>
                <Link to="/shop?filter=new" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/shop?category=oversized-tees" className="hover:text-white transition-colors">
                  Oversized Tees
                </Link>
              </li>
              <li>
                <Link to="/shop?category=hoodies" className="hover:text-white transition-colors">
                  Hoodies &amp; Sweatshirts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=bottoms" className="hover:text-white transition-colors">
                  Bottoms &amp; Cargos
                </Link>
              </li>
              <li>
                <Link to="/shop?category=outerwear" className="hover:text-white transition-colors">
                  Outerwear
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EAE8E3]/50">
              CLIENT CARE
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EAE8E3]/80">
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  Track Order &amp; History
                </Link>
              </li>
              <li>
                <Link to="/about#returns" className="hover:text-white transition-colors">
                  Returns &amp; 7-Day Exchanges
                </Link>
              </li>
              <li>
                <Link to="/about#shipping" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Size Guide
                </button>
              </li>
              <li>
                <Link to="/about#faq" className="hover:text-white transition-colors">
                  FAQs &amp; Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Socials */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EAE8E3]/50">
              CONNECT
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EAE8E3]/80">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram (@wear_zevi)
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  YouTube Studio
                </a>
              </li>
              <li>
                <Link to="/lookbook" className="hover:text-white transition-colors">
                  Editorial Lookbook
                </Link>
              </li>
              <li className="pt-2 text-[11px] text-[#EAE8E3]/50">
                concierge@zevi.studio
                <br />
                Mumbai • New Delhi
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.16em] uppercase text-[#EAE8E3]/50">
          <p>© {new Date().getFullYear()} ZEVI STUDIO PVT. LTD. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-6">
            <span>PRIVACY POLICY</span>
            <span>TERMS OF SERVICE</span>
            <span>INR (₹)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
