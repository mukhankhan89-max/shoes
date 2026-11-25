import React, { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { PageRoute } from '../types/footwear';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    cartCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
  } = useBoutique();

  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navItems: { label: string; target: PageRoute }[] = [
    { label: 'Home', target: 'home' },
    { label: 'High Heels', target: 'high-heels' },
    { label: 'Ballet Flats', target: 'ballet-flats' },
    { label: 'About', target: 'about' },
    { label: 'Contact', target: 'contact' },
  ];

  const handleNavClick = (target: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#EADFD2]/95 backdrop-blur-md border-b border-[#CFC0AE]">
      {/* Slim Dismissible Seasonal Banner */}
      {bannerVisible && (
        <div className="bg-[#E0D2C0] border-b border-[#CFC0AE] px-9 py-1.5 text-center relative flex items-center justify-center min-h-[34px]">
          <p className="text-[11px] sm:text-xs text-[#4E4639] tracking-[0.04em] sm:tracking-[0.06em] leading-snug">
            <span className="hidden sm:inline">Complimentary white-glove delivery over $350 · </span>
            <span>
              Code <strong className="font-semibold text-[#25211E] tabular-nums">ATELIER15</strong>{' '}
              for 15% off
            </span>
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center text-[#4A423C] hover:text-[#25211E] transition-colors focus-visible:outline-2 focus-visible:outline-[#C6A15B] rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Top Bar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 md:px-10 lg:px-16 h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
        {/* Zone 1: Mobile Menu Trigger + Single-Element Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden min-w-[44px] min-h-[44px] -ml-1 inline-flex items-center justify-center text-[#25211E] hover:text-[#634810] transition-colors rounded-md focus-visible:outline-2 focus-visible:outline-[#C6A15B] cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-serif text-base sm:text-xl font-medium tracking-tight text-[#25211E] hover:text-[#634810] transition-colors truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B] rounded"
          >
            Maison Haute Parure
          </button>
        </div>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = route === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className={`relative py-1 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B] rounded ${
                  isActive
                    ? 'text-[#25211E]'
                    : 'text-[#4A423C] hover:text-[#25211E]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C6A15B] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search, Wishlist, & Primary Shopping Bag Action */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsSearchOpen(true);
            }}
            aria-label="Search footwear collection"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#25211E] hover:bg-[#E0D2C0]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B]"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsWishlistOpen(true);
            }}
            aria-label={`Wishlist with ${wishlistCount} saved items`}
            className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#25211E] hover:bg-[#E0D2C0]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A15B]"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EED7D1] text-[#25211E] text-[10px] font-semibold leading-4 text-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsCartOpen(true);
            }}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="min-h-[44px] px-3 sm:px-4 py-2 inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer shadow-[0_2px_10px_rgba(198,161,91,0.18)] focus-visible:outline-2 focus-visible:outline-[#25211E]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#CFC0AE] bg-[#F2E9DD] px-4 py-4 space-y-1.5 shadow-lg max-h-[calc(100dvh-6rem)] overflow-y-auto"
        >
          {navItems.map((item) => {
            const isActive = route === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className={`w-full min-h-[46px] px-3.5 flex items-center justify-between rounded-lg text-sm font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E0D2C0] text-[#25211E] font-semibold'
                    : 'text-[#4A423C] hover:bg-[#E0D2C0]/60 hover:text-[#25211E]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && <span className="text-xs text-[#634810]">Active</span>}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#CFC0AE]/70 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsWishlistOpen(true);
              }}
              className="min-h-[44px] px-3 rounded-lg bg-[#EADFD2] border border-[#CFC0AE] text-xs font-semibold uppercase tracking-[0.1em] text-[#25211E] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-[#634810]" />
              <span>Wishlist ({wishlistCount})</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('checkout')}
              className="min-h-[44px] px-3 rounded-lg bg-[#25211E] text-[#FAF6F0] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Checkout</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
