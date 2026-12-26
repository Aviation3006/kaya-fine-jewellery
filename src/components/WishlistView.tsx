import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import type { Currency, MetalFinish, Product, RegisteredUser } from '../types/store';
import { formatPrice, getProductPrice } from '../utils/format';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  cardFinishes: Record<string, MetalFinish>;
  currency: Currency;
  currentUser: RegisteredUser | null;
  onBack: () => void;
  onOpenAccount: () => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, finish: MetalFinish) => void;
}

export function WishlistView({
  products,
  wishlistIds,
  cardFinishes,
  currency,
  currentUser,
  onBack,
  onOpenAccount,
  onToggleWishlist,
  onOpenProduct,
}: WishlistViewProps) {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)]">
      <div className="border-b border-[#E5DDD2]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1A1817] hover:text-[#8D6D3B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>

          {!currentUser && (
            <button
              type="button"
              onClick={onOpenAccount}
              className="text-[12px] font-medium text-[#8D6D3B] hover:text-[#1A1817] underline underline-offset-4 cursor-pointer"
            >
              Sign in to sync across visits
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="pb-6 border-b border-[#E5DDD2]">
          <h1 className="font-editorial text-[34px] sm:text-[40px] leading-tight font-medium text-[#1A1817]">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-[13.5px] text-[#5C5550] tabular-nums">
            {savedProducts.length} curated {savedProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-10 text-center max-w-[480px] mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center mx-auto text-[#8D6D3B]">
              <Heart className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-editorial text-[26px] font-medium text-[#1A1817]">
              Your wishlist is empty
            </h2>
            <p className="mt-1.5 text-[13px] text-[#5C5550] leading-relaxed">
              Save any piece from the collection to compare finishes and ring sizes later.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[13px] font-medium cursor-pointer"
            >
              Explore the Collection
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6">
            {savedProducts.map((product) => {
              const finish = cardFinishes[product.id] ?? '18K Yellow Gold';
              return (
                <article key={product.id} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product, finish)}
                    className="w-full text-left rounded-xl overflow-hidden bg-[#F2EDE6] border border-[#E5DDD2] cursor-pointer"
                  >
                    <div className="aspect-[4/5] overflow-hidden">
                      <img
                        src={product.images[finish]}
                        alt={`${product.name} in ${finish}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </button>
                  <div className="pt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product, finish)}
                        className="text-left cursor-pointer"
                      >
                        <h3 className="font-editorial text-[20px] font-medium text-[#1A1817] leading-tight">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-[12px] text-[#5C5550] mt-0.5">{finish}</p>
                      <p className="text-[13.5px] font-semibold text-[#1A1817] mt-1 tabular-nums">
                        {formatPrice(getProductPrice(product, currency), currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-2 rounded-full text-[#7A726B] hover:text-[#1A1817] hover:bg-[#F2EDE6] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
