import { Heart } from 'lucide-react';
import { METAL_FINISHES } from '../data/catalog';
import type { Currency, MetalFinish, Product } from '../types/store';
import { formatPrice, getProductPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  currency: Currency;
  selectedFinish: MetalFinish;
  isWishlisted: boolean;
  onFinishChange: (productId: string, finish: MetalFinish) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, finish: MetalFinish) => void;
}

export function ProductCard({
  product,
  currency,
  selectedFinish,
  isWishlisted,
  onFinishChange,
  onToggleWishlist,
  onOpenProduct,
}: ProductCardProps) {
  const price = getProductPrice(product, currency);
  const activeImage = product.images[selectedFinish];

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpenProduct(product, selectedFinish)}
          className="w-full text-left block rounded-xl overflow-hidden bg-[#F2EDE6] border border-[#E5DDD2] transition-colors group-hover:border-[#C7B393] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B08D57]"
          aria-label={`View ${product.name} in ${selectedFinish}, ${formatPrice(price, currency)}`}
        >
          <div className="w-full aspect-[4/5] overflow-hidden">
            <img
              src={activeImage}
              alt={`${product.name} in ${selectedFinish}`}
              className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>
        </button>

        {/* Subtle Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer active:scale-[0.92] ${
            isWishlisted
              ? 'bg-[#1A1817] border-[#1A1817] text-[#FAF8F5]'
              : 'bg-[#FAF8F5]/85 backdrop-blur-xs border-[#E5DDD2] text-[#1A1817] hover:border-[#B08D57]'
          }`}
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.75}
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Product Details + Interactive Finish Dots */}
      <div className="pt-3 pb-1 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#8D6D3B] truncate">
            {product.metalTag}
          </span>

          {/* Interactive Finish Swatch Dots */}
          <div
            role="group"
            aria-label={`Select metal finish for ${product.name}`}
            className="flex items-center gap-1.5 shrink-0"
          >
            {METAL_FINISHES.filter((f) => product.finishes.includes(f.name)).map((finish) => {
              const isSelected = selectedFinish === finish.name;
              return (
                <button
                  key={finish.name}
                  type="button"
                  onClick={() => onFinishChange(product.id, finish.name)}
                  aria-label={`${product.name} ${finish.name}`}
                  aria-pressed={isSelected}
                  title={finish.name}
                  className={`w-3.5 h-3.5 rounded-full border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#1A1817] ring-1 ring-[#1A1817] ring-offset-1 ring-offset-[#FAF8F5] scale-105'
                      : 'border-[#1A1817]/20 hover:scale-110'
                  }`}
                  style={{ background: finish.swatchGradient }}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product, selectedFinish)}
          className="mt-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B08D57] rounded-xs"
        >
          <h3 className="font-editorial text-[19px] sm:text-[22px] leading-[1.15] font-medium text-[#1A1817] group-hover:text-[#6E532B] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-1 text-[12px] leading-snug text-[#5C5550] line-clamp-1">
          {product.tagline}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <span className="text-[14px] font-semibold text-[#1A1817] tabular-nums">
            {formatPrice(price, currency)}
          </span>
          <span className="text-[11px] text-[#5C5550] truncate">{selectedFinish}</span>
        </div>
      </div>
    </article>
  );
}
