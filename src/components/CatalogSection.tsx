import type { CategoryFilter, Currency, MetalFinish, Product } from '../types/store';
import { ProductCard } from './ProductCard';

const CATEGORIES: CategoryFilter[] = ['All', 'Rings', 'Necklaces', 'Earrings'];

interface CatalogSectionProps {
  products: Product[];
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  currency: Currency;
  cardFinishes: Record<string, MetalFinish>;
  wishlistIds: string[];
  onCardFinishChange: (productId: string, finish: MetalFinish) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, finish: MetalFinish) => void;
}

export function CatalogSection({
  products,
  activeCategory,
  onCategoryChange,
  currency,
  cardFinishes,
  wishlistIds,
  onCardFinishChange,
  onToggleWishlist,
  onOpenProduct,
}: CatalogSectionProps) {
  const filtered =
    activeCategory === 'All'
      ? products
      : products.filter((item) => item.category === activeCategory);

  return (
    <section
      id="catalog"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14"
      aria-label="Fine jewellery collection"
    >
      {/* Header & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD2]">
        <div>
          <h2 className="font-editorial text-[30px] sm:text-[36px] font-medium tracking-[-0.015em] text-[#1A1817] leading-tight">
            The Collection
          </h2>
          <p className="text-[13px] sm:text-[14px] text-[#5C5550] mt-1">
            Switch metal finishes directly on each piece or open any silhouette for calibrated ring sizing and craft specs.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter collection by category"
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer active:scale-[0.97] min-h-[36px] sm:min-h-[38px] ${
                  isActive
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'bg-[#F2EDE6] text-[#1A1817] border border-[#E5DDD2] hover:border-[#B08D57]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
        {filtered.map((product) => {
          const finish = cardFinishes[product.id] ?? product.finishes[0] ?? '18K Yellow Gold';
          return (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              selectedFinish={finish}
              isWishlisted={wishlistIds.includes(product.id)}
              onFinishChange={onCardFinishChange}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
            />
          );
        })}
      </div>
    </section>
  );
}
