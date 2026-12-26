import { Heart, ShoppingBag, User } from 'lucide-react';
import type { Currency, RegisteredUser } from '../types/store';

interface HeaderProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  cartCount: number;
  wishlistCount: number;
  currentUser: RegisteredUser | null;
  onNavigateHome: () => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
}

export function Header({
  currency,
  onCurrencyChange,
  cartCount,
  wishlistCount,
  currentUser,
  onNavigateHome,
  onOpenWishlist,
  onOpenAccount,
  onOpenCart,
}: HeaderProps) {
  const freeThresholdLabel = currency === 'INR' ? '₹5,000' : '$75';

  return (
    <header className="sticky top-0 z-30 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#1A1817] text-[#FAF8F5] px-3 py-2 text-center border-b border-[#2C2825]">
        <p className="max-w-[1200px] mx-auto text-[11px] sm:text-xs font-normal tracking-[0.03em] leading-snug">
          Complimentary Insured Express Delivery on Orders Above {freeThresholdLabel} • BIS Hallmarked Fine Jewellery
        </p>
      </div>

      {/* Main Sticky Navigation */}
      <div className="bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E5DDD2]">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 h-[60px] flex items-center justify-between gap-2">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-baseline gap-2.5 text-left group cursor-pointer focus-visible:rounded-sm shrink-0"
            aria-label="KAYA Fine Jewellery home"
          >
            <span className="font-editorial text-[24px] sm:text-[30px] font-semibold tracking-[0.18em] text-[#1A1817] leading-none">
              KAYA
            </span>
            <span className="hidden md:inline-block text-[10px] tracking-[0.22em] uppercase text-[#5C5550] font-medium">
              Fine Jewellery
            </span>
          </button>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* INR / USD Switcher */}
            <div
              role="group"
              aria-label="Select currency"
              className="inline-flex items-center bg-[#F2EDE6] border border-[#E5DDD2] rounded-full p-0.5"
            >
              <button
                type="button"
                onClick={() => onCurrencyChange('INR')}
                aria-pressed={currency === 'INR'}
                className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer tabular-nums min-h-[32px] ${
                  currency === 'INR'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'text-[#5C5550] hover:text-[#1A1817]'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                aria-pressed={currency === 'USD'}
                className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer tabular-nums min-h-[32px] ${
                  currency === 'USD'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'text-[#5C5550] hover:text-[#1A1817]'
                }`}
              >
                $ USD
              </button>
            </div>

            {/* Wishlist */}
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Saved wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'piece' : 'pieces'}`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F2EDE6] border border-[#E5DDD2] text-[#1A1817] hover:border-[#B08D57] active:scale-[0.96] transition-all cursor-pointer"
            >
              <Heart className="w-[17px] h-[17px]" strokeWidth={1.65} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span
                  data-testid="wishlist-badge"
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center tabular-nums ring-2 ring-[#FAF8F5]"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Account */}
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={
                currentUser ? `Account signed in as ${currentUser.fullName}` : 'Account sign in'
              }
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F2EDE6] border border-[#E5DDD2] text-[#1A1817] hover:border-[#B08D57] active:scale-[0.96] transition-all cursor-pointer"
            >
              <User className="w-[17px] h-[17px]" strokeWidth={1.65} aria-hidden="true" />
              {currentUser && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#264633] ring-2 ring-[#FAF8F5]"
                />
              )}
            </button>

            {/* Bag */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F2EDE6] border border-[#E5DDD2] text-[#1A1817] hover:border-[#B08D57] active:scale-[0.96] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.65} aria-hidden="true" />
              {cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B08D57] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center tabular-nums ring-2 ring-[#FAF8F5]"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
