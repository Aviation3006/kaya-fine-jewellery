import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, STANDARD_INSURED_SHIPPING } from '../data/catalog';
import type { CartItem, Currency, Product } from '../types/store';
import { formatPrice, formatRingSizeFull, getProductPrice } from '../utils/format';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  currency: Currency;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  currency,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const productMap = new Map(products.map((p) => [p.id, p]));
  const detailedItems = items
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      const unitPrice = getProductPrice(product, currency);
      const maxStock =
        product.hasRingSizes && item.sizeIndex !== null
          ? (product.inventoryBySize?.[item.sizeIndex]?.count ?? 5)
          : (product.nonRingStock?.count ?? 5);
      return { item, product, unitPrice, maxStock };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.item.quantity,
    0,
  );
  const totalCount = detailedItems.reduce((sum, entry) => sum + entry.item.quantity, 0);

  const threshold = FREE_SHIPPING_THRESHOLD[currency];
  const remainingForFreeShipping = Math.max(0, threshold - subtotal);
  const progressPercent = subtotal === 0 ? 0 : Math.min(100, Math.round((subtotal / threshold) * 100));
  const shippingFee =
    subtotal === 0 || remainingForFreeShipping === 0 ? 0 : STANDARD_INSURED_SHIPPING[currency];

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="presentation">
      <div
        className="fixed inset-0 bg-[#1A1817]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="relative z-10 w-full max-w-[420px] h-full bg-[#FAF8F5] shadow-2xl border-l border-[#E5DDD2] flex flex-col animate-drawer-in"
      >
        <div className="px-5 h-[62px] border-b border-[#E5DDD2] flex items-center justify-between shrink-0">
          <div className="flex items-baseline gap-2">
            <h2
              id="cart-drawer-title"
              className="font-editorial text-[26px] font-medium text-[#1A1817] leading-none"
            >
              Your Bag
            </h2>
            <span className="text-[12px] text-[#5C5550] tabular-nums">
              ({totalCount} {totalCount === 1 ? 'piece' : 'pieces'})
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 -mr-2 rounded-full inline-flex items-center justify-center text-[#1A1817] hover:bg-[#F2EDE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="bg-[#F2EDE6] px-5 py-3.5 border-b border-[#E5DDD2] shrink-0">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[#1A1817]">
            <Truck className="w-4 h-4 text-[#8D6D3B] shrink-0" aria-hidden="true" />
            {subtotal === 0 ? (
              <span>
                Complimentary insured delivery on orders above {formatPrice(threshold, currency)}
              </span>
            ) : remainingForFreeShipping === 0 ? (
              <span className="text-[#264633]">
                Complimentary Insured Express Delivery unlocked
              </span>
            ) : (
              <span>
                Add{' '}
                <strong className="font-semibold tabular-nums">
                  {formatPrice(remainingForFreeShipping, currency)}
                </strong>{' '}
                more for Complimentary Insured Delivery
              </span>
            )}
          </div>
          <div
            className="mt-2 h-1.5 w-full rounded-full bg-[#E1D8CA] overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Complimentary insured delivery threshold progress"
          >
            <div
              className="h-full rounded-full bg-[#B08D57] transition-[width] duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {detailedItems.length === 0 ? (
          <div className="flex-1 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-full bg-[#F2EDE6] border border-[#E5DDD2] flex items-center justify-center text-[#8D6D3B]">
              <ShoppingBag className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-editorial text-2xl font-medium text-[#1A1817]">
              Your bag is empty
            </h3>
            <p className="mt-1.5 text-[13px] text-[#5C5550] max-w-[30ch] leading-relaxed">
              Explore our BIS hallmarked rings, necklaces, and earrings to begin your selection.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[13px] font-medium hover:bg-[#2C2826] transition-colors cursor-pointer"
            >
              Explore the Collection
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5 divide-y divide-[#E5DDD2]">
              {detailedItems.map(({ item, product, unitPrice, maxStock }) => {
                const sizeText =
                  item.sizeIndex !== null
                    ? formatRingSizeFull(item.sizeIndex, currency)
                    : product.nonRingDetail ?? 'Standard Fit';
                const atMaxStock = item.quantity >= maxStock;

                return (
                  <li key={item.cartKey} className="py-4 flex gap-3.5">
                    <div className="w-[74px] h-[92px] rounded-xl overflow-hidden bg-[#F2EDE6] border border-[#E5DDD2] shrink-0">
                      <img
                        src={product.images[item.finish]}
                        alt={`${product.name} in ${item.finish}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-editorial text-[20px] leading-[1.12] font-medium text-[#1A1817]">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartKey)}
                          aria-label={`Remove ${product.name} from bag`}
                          className="p-1.5 -mr-1.5 -mt-1 rounded-full text-[#7C746D] hover:text-[#1A1817] hover:bg-[#F2EDE6] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.65} />
                        </button>
                      </div>

                      <p className="mt-1 text-[12px] text-[#5C5550]">{item.finish}</p>
                      <p className="text-[12px] text-[#8D6D3B] font-medium tabular-nums">
                        {sizeText}
                      </p>

                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#D9D0C3] bg-[#F2EDE6]/60">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartKey, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-l-full text-[#1A1817] hover:bg-[#EAE2D6] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                          <span
                            className="w-7 text-center text-[12.5px] font-semibold text-[#1A1817] tabular-nums"
                            aria-label="Quantity"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartKey, 1)}
                            disabled={atMaxStock}
                            aria-label={`Increase quantity of ${product.name}`}
                            className={`w-8 h-8 inline-flex items-center justify-center rounded-r-full transition-colors ${
                              atMaxStock
                                ? 'text-[#A0988F] cursor-not-allowed'
                                : 'text-[#1A1817] hover:bg-[#EAE2D6] cursor-pointer'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-[14px] font-semibold text-[#1A1817] tabular-nums">
                            {formatPrice(unitPrice * item.quantity, currency)}
                          </span>
                          {atMaxStock && maxStock <= 2 && (
                            <p className="text-[10.5px] text-[#92400E] font-medium">
                              Only {maxStock} available
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="bg-[#FAF8F5] border-t border-[#E5DDD2] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 shrink-0">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex items-center justify-between text-[#5C5550]">
                  <span>Insured Express Shipping</span>
                  <span className="tabular-nums font-medium text-[#1A1817]">
                    {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[15px] font-semibold text-[#1A1817] pt-1 border-t border-[#EFE8DE]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full py-3.5 px-5 rounded-full bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] active:scale-[0.98] text-[14px] font-semibold transition-all cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
