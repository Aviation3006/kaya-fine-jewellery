import type { CategoryFilter } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CategoryFilter) => void;
  onNavigateCraft: () => void;
  onOpenAccount: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

const FOOTER_LINK_CLASS =
  'block w-full text-left hover:text-[#1A1817] transition-colors cursor-pointer';

export function Footer({
  onSelectCategory,
  onNavigateCraft,
  onOpenAccount,
  onOpenWishlist,
  onOpenCart,
}: FooterProps) {
  return (
    <footer className="border-t border-[#E5DDD2] bg-[#F2EDE6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pb-10 border-b border-[#DED5C8]">
          {/* Collections */}
          <div className="text-left">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1817]">
              Collections
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#5C5550]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('All')}
                  className={FOOTER_LINK_CLASS}
                >
                  All Fine Jewellery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Rings')}
                  className={FOOTER_LINK_CLASS}
                >
                  Rings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Necklaces')}
                  className={FOOTER_LINK_CLASS}
                >
                  Necklaces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Earrings')}
                  className={FOOTER_LINK_CLASS}
                >
                  Earrings
                </button>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="text-left">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1817]">
              Client Care
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#5C5550]">
              <li>
                <a
                  href="mailto:concierge@kayafinejewellery.com"
                  className={FOOTER_LINK_CLASS}
                >
                  Client Concierge
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  Insured Express Shipping
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  15-Day Size Exchange
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  Care &amp; Polishing
                </button>
              </li>
            </ul>
          </div>

          {/* Sizing & Purity */}
          <div className="text-left">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1817]">
              Sizing &amp; Purity
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#5C5550]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Rings')}
                  className={FOOTER_LINK_CLASS}
                >
                  IN &amp; US Ring Sizing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  BIS 750 Hallmark
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  18K Gold Vermeil
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateCraft}
                  className={FOOTER_LINK_CLASS}
                >
                  925 Sterling Silver
                </button>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="text-left">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1817]">
              Account
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#5C5550]">
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className={FOOTER_LINK_CLASS}
                >
                  Member Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWishlist}
                  className={FOOTER_LINK_CLASS}
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className={FOOTER_LINK_CLASS}
                >
                  Order History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className={FOOTER_LINK_CLASS}
                >
                  Shopping Bag
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-editorial text-[22px] tracking-[0.18em] font-semibold text-[#1A1817]">
              KAYA
            </span>
            <span className="text-[12px] text-[#5C5550]">
              © 2026 KAYA Fine Jewellery. All rights reserved.
            </span>
          </div>

          <p className="text-[11px] text-[#7A726B]">Site by Slovik Studios</p>
        </div>
      </div>
    </footer>
  );
}
