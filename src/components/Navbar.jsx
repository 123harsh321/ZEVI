import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Collections', to: '/#collections' },
  { label: 'Order History', to: '/account' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const { itemCount, setIsDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { setIsSearchOpen, setIsWishlistOpen, setIsSizeGuideOpen } = useShop();
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const useTransparent = isHome && !scrolled && !mobileOpen;

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      {/* Main Navigation Bar */}
      <nav
        className={`transition-all duration-300 ${
          useTransparent
            ? 'bg-transparent text-[#111111]'
            : 'bg-[#EAE8E3]/95 backdrop-blur-md text-[#111111] border-b border-[#111111]/12'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          {/* Left: Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-1.5 -ml-1.5 hover:opacity-70 transition-opacity cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              className="font-[var(--font-display)] text-2xl sm:text-[26px] font-bold tracking-[0.14em] uppercase"
            >
              ZEVI
            </Link>
          </div>

          {/* Center: Desktop Links */}
          <ul className="hidden lg:flex items-center gap-8 text-[11px] font-medium tracking-[0.16em] uppercase">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="relative py-1 hover:opacity-65 transition-opacity"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {user?.isAdmin && (
              <li>
                <Link
                  to="/admin"
                  className="relative py-1 px-2.5 bg-[#111111] text-[#EAE8E3] hover:opacity-80 transition-opacity"
                >
                  Admin
                </Link>
              </li>
            )}
          </ul>

          {/* Right: Search, Login/Account, Wishlist, Bag */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden md:inline">SEARCH</span>
            </button>

            <Link
              to="/account"
              aria-label={isAuthenticated ? 'Account' : 'Login'}
              className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-65 transition-opacity"
            >
              <User className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden md:inline">
                {isAuthenticated ? user.name.split(' ')[0] : 'LOGIN'}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Wishlist"
              className="relative flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
            >
              <Heart className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden md:inline">WISHLIST</span>
              {wishlistCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 bg-[#111111] text-[#EAE8E3] text-[9px] font-semibold">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Shopping Bag"
              className="relative flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden sm:inline">BAG ({itemCount})</span>
              {itemCount > 0 && (
                <span className="sm:hidden inline-flex items-center justify-center min-w-[16px] h-4 px-1 bg-[#111111] text-[#EAE8E3] text-[9px] font-semibold">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#EAE8E3] border-b border-[#111111]/15 px-6 py-6 space-y-5">
            <ul className="space-y-4">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="block text-sm font-medium tracking-[0.16em] uppercase py-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pt-4 border-t border-[#111111]/12 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setIsSizeGuideOpen(true);
                }}
                className="underline underline-offset-4 cursor-pointer"
              >
                Size Guide
              </button>
              <Link to="/checkout" className="underline underline-offset-4">
                Checkout
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
