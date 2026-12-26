import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  PackageCheck,
  Ruler,
  ShieldCheck,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { METAL_FINISHES, RING_SIZES } from '../data/catalog';
import type { Currency, MetalFinish, Product } from '../types/store';
import {
  estimateMetalWeightGrams,
  formatPrice,
  formatRingSizeLabel,
  getProductPrice,
  getRingSizeSpec,
} from '../utils/format';
import { RingSizeVisualizer } from './RingSizeVisualizer';

interface ProductDetailViewProps {
  product: Product;
  currency: Currency;
  initialFinish: MetalFinish;
  isWishlisted: boolean;
  onBack: () => void;
  onFinishChange: (productId: string, finish: MetalFinish) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (params: {
    product: Product;
    finish: MetalFinish;
    sizeIndex: number | null;
  }) => boolean;
}

const GALLERY_FRAMES = [
  { id: 'studio', label: 'Studio View', scaleClass: 'scale-100 object-center' },
  { id: 'macro', label: 'Macro Detail', scaleClass: 'scale-[1.48] object-center' },
  { id: 'profile', label: 'Contour & Finish', scaleClass: 'scale-[1.24] object-[50%_38%]' },
] as const;

export function ProductDetailView({
  product,
  currency,
  initialFinish,
  isWishlisted,
  onBack,
  onFinishChange,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailViewProps) {
  const [selectedFinish, setSelectedFinish] = useState<MetalFinish>(initialFinish);
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState<number | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [isNudging, setIsNudging] = useState(false);
  const [addFeedback, setAddFeedback] = useState<'idle' | 'added' | 'maxed'>('idle');

  const stageImgRef = useRef<HTMLImageElement>(null);
  const sizeSectionRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedFinish(initialFinish);
    setActiveFrameIdx(0);
    setIsZoomed(false);
    setSelectedSizeIndex(null);
    setShowSizeGuide(false);
    setSizeError(false);
    setIsNudging(false);
    setAddFeedback('idle');
    window.scrollTo?.({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [product.id, initialFinish]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (nudgeTimerRef.current !== null) window.clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  // Preload alternate finish studio images cleanly so swatch transitions feel instant
  useEffect(() => {
    product.finishes.forEach((finish) => {
      const img = new window.Image();
      img.src = product.images[finish];
    });
  }, [product]);

  const activeImage = product.images[selectedFinish];
  const price = getProductPrice(product, currency);
  const formattedPrice = formatPrice(price, currency);

  const selectedStock =
    product.hasRingSizes && selectedSizeIndex !== null
      ? product.inventoryBySize?.[selectedSizeIndex]
      : product.nonRingStock;

  const selectedSizeSpec =
    product.hasRingSizes && selectedSizeIndex !== null
      ? getRingSizeSpec(selectedSizeIndex)
      : undefined;

  const handleFinishSelect = (finish: MetalFinish) => {
    setSelectedFinish(finish);
    setAddFeedback('idle');
    onFinishChange(product.id, finish);
  };

  const handleSizeSelect = (index: number) => {
    const stock = product.inventoryBySize?.[index];
    if (!stock || stock.status === 'sold_out') return;
    setSelectedSizeIndex(index);
    setSizeError(false);
    setAddFeedback('idle');
  };

  const handleAddClick = () => {
    if (product.hasRingSizes && selectedSizeIndex === null) {
      setSizeError(true);
      setIsNudging(false);
      if (nudgeTimerRef.current !== null) window.clearTimeout(nudgeTimerRef.current);
      window.requestAnimationFrame(() => {
        setIsNudging(true);
        nudgeTimerRef.current = window.setTimeout(() => setIsNudging(false), 400);
      });
      sizeSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }

    const added = onAddToBag({
      product,
      finish: selectedFinish,
      sizeIndex: product.hasRingSizes ? selectedSizeIndex : null,
    });

    if (!added) {
      setAddFeedback('maxed');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setAddFeedback('idle'), 1800);
      return;
    }

    setAddFeedback('added');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAddFeedback('idle'), 1400);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed || !stageImgRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    stageImgRef.current.style.transformOrigin = `${xPct}% ${yPct}%`;
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setActiveFrameIdx((prev) => (prev + 1) % GALLERY_FRAMES.length);
    } else {
      setActiveFrameIdx((prev) => (prev - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length);
    }
  };

  const activeFrame = GALLERY_FRAMES[activeFrameIdx];
  const calculatedWeight = estimateMetalWeightGrams(
    product.craftSpecs.baseWeightGrams,
    selectedFinish,
    product.hasRingSizes ? selectedSizeIndex : null,
  );

  return (
    <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)]">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#E5DDD2] bg-[#FAF8F5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1A1817] hover:text-[#8D6D3B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>

          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[12px] text-[#5C5550]">
            <span>Collections</span>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="text-[#1A1817] font-medium">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A1817] hover:text-[#8D6D3B] transition-colors cursor-pointer"
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.7}
              fill={isWishlisted ? '#1A1817' : 'none'}
              aria-hidden="true"
            />
            <span>{isWishlisted ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Studio Stage */}
      <div className="max-w-[1200px] mx-auto px-0 sm:px-6 pt-0 sm:pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-8 lg:gap-12 items-start">
          {/* LEFT: Sticky Stage Gallery (Edge-to-Edge Mobile Swipeable + Hover/Tap Macro Zoom) */}
          <div className="lg:sticky lg:top-[116px] space-y-3">
            <div
              className={`relative w-full aspect-[4/5] sm:rounded-2xl overflow-hidden bg-[#F2EDE6] border-y sm:border border-[#E5DDD2] select-none ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
              onClick={() => setIsZoomed((prev) => !prev)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => {
                if (stageImgRef.current) {
                  stageImgRef.current.style.transformOrigin = 'center center';
                }
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                ref={stageImgRef}
                src={activeImage}
                alt={`${product.name} in ${selectedFinish} — ${activeFrame.label}`}
                className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                  isZoomed ? 'scale-[1.85]' : activeFrame.scaleClass
                }`}
              />

              {/* Subtle Macro Zoom & Angle Pill */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-[#FAF8F5]/90 backdrop-blur-xs border border-[#E5DDD2] text-[11px] font-medium text-[#1A1817]">
                  {selectedFinish} · {activeFrame.label}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed((prev) => !prev);
                  }}
                  aria-label={isZoomed ? 'Exit macro zoom' : 'Inspect macro detail'}
                  className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FAF8F5]/90 backdrop-blur-xs border border-[#E5DDD2] text-[11px] font-medium text-[#1A1817] hover:border-[#B08D57] cursor-pointer"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Zoom</span>
                    </>
                  )}
                </button>
              </div>

              {/* Mobile Carousel Arrows */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(false);
                  setActiveFrameIdx((prev) => (prev - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length);
                }}
                aria-label="Previous gallery frame"
                className="sm:hidden absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FAF8F5]/80 border border-[#E5DDD2] flex items-center justify-center text-[#1A1817]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(false);
                  setActiveFrameIdx((prev) => (prev + 1) % GALLERY_FRAMES.length);
                }}
                aria-label="Next gallery frame"
                className="sm:hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FAF8F5]/80 border border-[#E5DDD2] flex items-center justify-center text-[#1A1817]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Multi-Angle / Macro Framing Thumbnails */}
            <div className="px-4 sm:px-0 grid grid-cols-3 gap-2.5">
              {GALLERY_FRAMES.map((frame, index) => {
                const isActive = activeFrameIdx === index;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => {
                      setIsZoomed(false);
                      setActiveFrameIdx(index);
                    }}
                    className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#1A1817] ring-1 ring-[#1A1817]'
                        : 'border-[#E5DDD2] hover:border-[#B08D57]'
                    }`}
                  >
                    <div className="aspect-[5/4] overflow-hidden bg-[#F2EDE6]">
                      <img
                        src={activeImage}
                        alt=""
                        aria-hidden="true"
                        className={`w-full h-full object-cover ${frame.scaleClass}`}
                      />
                    </div>
                    <span className="block px-2.5 py-1.5 text-[11px] font-medium text-[#1A1817] bg-[#FAF8F5] truncate">
                      {frame.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: KAYA Buy Box */}
          <div className="px-4 sm:px-0 space-y-6">
            <div className="border-b border-[#E5DDD2] pb-5">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                {product.metalTag}
              </span>
              <h1 className="mt-1.5 font-editorial text-[34px] sm:text-[42px] leading-[1.06] font-medium text-[#1A1817]">
                {product.name}
              </h1>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <p className="text-[22px] font-semibold text-[#1A1817] tabular-nums">
                  {formattedPrice}
                </p>
                <span className="text-[12px] text-[#5C5550]">{product.craftDetail}</span>
              </div>
              <p className="mt-3.5 text-[14px] leading-relaxed text-[#5C5550]">
                {product.description}
              </p>
            </div>

            {/* Interactive Metal Finish Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[12.5px] font-semibold text-[#1A1817]">Metal Finish</span>
                <span className="text-[12.5px] text-[#5C5550]">{selectedFinish}</span>
              </div>

              <div
                role="radiogroup"
                aria-label="Select metal finish"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                {METAL_FINISHES.filter((f) => product.finishes.includes(f.name)).map((finish) => {
                  const isSelected = selectedFinish === finish.name;
                  return (
                    <button
                      key={finish.name}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleFinishSelect(finish.name)}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                        isSelected
                          ? 'border-[#1A1817] bg-[#F2EDE6] shadow-2xs'
                          : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-[#1A1817]/20"
                        style={{ background: finish.swatchGradient }}
                        aria-hidden="true"
                      />
                      <span className="text-[12px] font-medium text-[#1A1817] leading-tight">
                        {finish.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ring Size Selector + True-Scale Band Visualizer */}
            {product.hasRingSizes ? (
              <div
                ref={sizeSectionRef}
                className={`space-y-3 ${isNudging ? 'animate-nudge' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold text-[#1A1817]">
                      Select Ring Size
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F2EDE6] border border-[#E5DDD2] text-[10.5px] font-medium text-[#5C5550]">
                      {currency === 'INR' ? 'Indian Scale' : 'US Scale'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    aria-expanded={showSizeGuide}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#8D6D3B] hover:text-[#1A1817] transition-colors cursor-pointer py-1"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ring Size Guide</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showSizeGuide ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* 5-Column Ring Size Picker */}
                <div
                  role="radiogroup"
                  aria-label="Select ring size"
                  className="grid grid-cols-5 gap-2"
                >
                  {RING_SIZES.map((spec) => {
                    const stock = product.inventoryBySize?.[spec.index] ?? {
                      status: 'in_stock' as const,
                      count: 5,
                    };
                    const isSoldOut = stock.status === 'sold_out';
                    const isLowStock = stock.status === 'low_stock';
                    const isSelected = selectedSizeIndex === spec.index;
                    const sizeDisplay = currency === 'INR' ? spec.inSize : spec.usSize;

                    return (
                      <button
                        key={spec.index}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={isSoldOut}
                        onClick={() => handleSizeSelect(spec.index)}
                        aria-label={`Size ${sizeDisplay}${
                          isSoldOut
                            ? ', Waitlist / Sold Out'
                            : isLowStock
                              ? `, Only ${stock.count} remaining`
                              : ', In Stock — Dispatches within 24h'
                        }`}
                        className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-all min-h-[60px] ${
                          isSoldOut
                            ? 'bg-[#ECE6DD] border-[#DFD7CB] text-[#8E867E] cursor-not-allowed opacity-75'
                            : isSelected
                              ? 'bg-[#1A1817] border-[#1A1817] text-[#FAF8F5] ring-2 ring-[#B08D57]/55 ring-offset-1 ring-offset-[#FAF8F5] cursor-pointer active:scale-[0.97]'
                              : isLowStock
                                ? 'bg-[#FEF9EE] border-[#DFB976] text-[#1A1817] hover:border-[#B08D57] cursor-pointer active:scale-[0.97]'
                                : 'bg-[#FAF8F5] border-[#E5DDD2] text-[#1A1817] hover:border-[#B08D57] cursor-pointer active:scale-[0.97]'
                        }`}
                      >
                        <span
                          className={`text-[15px] font-semibold tabular-nums leading-none ${
                            isSoldOut ? 'line-through' : ''
                          }`}
                        >
                          {sizeDisplay}
                        </span>
                        <span
                          className={`mt-1.5 text-[9.5px] font-medium leading-none tracking-tight ${
                            isSoldOut
                              ? 'text-[#7F776F]'
                              : isSelected
                                ? isLowStock
                                  ? 'text-[#F6C86E]'
                                  : 'text-[#D6E6DA]'
                                : isLowStock
                                  ? 'text-[#92400E]'
                                  : 'text-[#355943]'
                          }`}
                        >
                          {isSoldOut
                            ? 'Waitlist'
                            : isLowStock
                              ? `Only ${stock.count} left`
                              : 'In Stock'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Dispatch Status */}
                <div aria-live="polite">
                  {sizeError && selectedSizeIndex === null ? (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FEF3C7] border border-[#D97706]/35 text-[#92400E] text-[12.5px] font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Please select a ring size above to continue.</span>
                    </div>
                  ) : selectedStock && selectedSizeSpec ? (
                    selectedStock.status === 'low_stock' ? (
                      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FEF3C7]/75 border border-[#D97706]/30 text-[#92400E] text-[12.5px] font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {formatRingSizeLabel(selectedSizeSpec.index, currency)}: Only{' '}
                          {selectedStock.count} remaining
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#EDF3EE] border border-[#355943]/20 text-[#264633] text-[12.5px] font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {formatRingSizeLabel(selectedSizeSpec.index, currency)}: In Stock — Dispatches within 24h
                        </span>
                      </div>
                    )
                  ) : (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] text-[#5C5550] text-[12px]">
                      <span>Select a ring size for live dispatch availability (Size {currency === 'INR' ? '16' : '8'}: Waitlist / Sold Out)</span>
                    </div>
                  )}
                </div>

                {/* Expandable Ring Size Guide */}
                {showSizeGuide && (
                  <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-[12.5px] font-semibold text-[#1A1817]">
                        Inside Diameter Reference
                      </h3>
                      <span className="text-[11px] text-[#5C5550]">Tap an available size row</span>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-[#E5DDD2] bg-[#FAF8F5]">
                      <table className="w-full text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5DDD2] bg-[#F2EDE6]/60 text-[#5C5550]">
                            <th className="py-2 px-2.5 font-medium">IN Size</th>
                            <th className="py-2 px-2.5 font-medium">US Size</th>
                            <th className="py-2 px-2.5 font-medium">Diameter</th>
                            <th className="py-2 px-2.5 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFE8DE]">
                          {RING_SIZES.map((row) => {
                            const stock = product.inventoryBySize?.[row.index];
                            const isSoldOut = stock?.status === 'sold_out';
                            const isLow = stock?.status === 'low_stock';
                            const isActive = selectedSizeIndex === row.index;

                            return (
                              <tr
                                key={row.index}
                                onClick={() => !isSoldOut && handleSizeSelect(row.index)}
                                className={`transition-colors ${
                                  isSoldOut
                                    ? 'text-[#8E867E] bg-[#F4F0EA]'
                                    : isActive
                                      ? 'bg-[#B08D57]/12 text-[#1A1817] font-semibold cursor-pointer'
                                      : 'hover:bg-[#F2EDE6]/70 text-[#1A1817] cursor-pointer'
                                }`}
                              >
                                <td className="py-2 px-2.5 tabular-nums">IN {row.inSize}</td>
                                <td className="py-2 px-2.5 tabular-nums">US {row.usSize}</td>
                                <td className="py-2 px-2.5 tabular-nums">{row.diameterMm.toFixed(1)} mm</td>
                                <td className="py-2 px-2.5 text-right">
                                  {isSoldOut ? (
                                    <span className="text-[#8E867E]">Waitlist / Sold Out</span>
                                  ) : isLow ? (
                                    <span className="text-[#92400E] font-medium">
                                      Only {stock?.count} remaining
                                    </span>
                                  ) : (
                                    <span className="text-[#264633]">In Stock</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Real-Time True-Scale Band Visualizer */}
                <RingSizeVisualizer
                  selectedSizeIndex={selectedSizeIndex}
                  currency={currency}
                  finish={selectedFinish}
                  baseWeightGrams={product.craftSpecs.baseWeightGrams}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#F2EDE6] border border-[#E5DDD2]">
                  <span className="text-[12px] font-medium text-[#5C5550]">Fit &amp; Closure</span>
                  <span className="text-[12.5px] font-semibold text-[#1A1817]">
                    {product.nonRingDetail}
                  </span>
                </div>

                {selectedStock?.status === 'low_stock' ? (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FEF3C7]/75 border border-[#D97706]/30 text-[#92400E] text-[12.5px] font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Only {selectedStock.count} remaining — Dispatches within 24h</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EDF3EE] border border-[#355943]/20 text-[#264633] text-[12.5px] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>In Stock — Dispatches within 24h</span>
                  </div>
                )}
              </div>
            )}

            {/* Primary Add to Bag CTA */}
            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={handleAddClick}
                className={`w-full rounded-full py-4 px-6 text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] tabular-nums ${
                  addFeedback === 'added'
                    ? 'bg-[#264633] text-[#FAF8F5]'
                    : addFeedback === 'maxed'
                      ? 'bg-[#92400E] text-[#FAF8F5]'
                      : 'bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2E2A28]'
                }`}
              >
                {addFeedback === 'added' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : addFeedback === 'maxed' ? (
                  <span>Maximum Available Quantity in Bag</span>
                ) : (
                  <span>Add to Bag — {formattedPrice}</span>
                )}
              </button>

              <div className="grid grid-cols-3 gap-2 pt-1 text-[11.5px] text-[#5C5550]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8D6D3B] shrink-0" aria-hidden="true" />
                  <span>BIS Hallmarked</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#8D6D3B] shrink-0" aria-hidden="true" />
                  <span>Insured Express</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-[#8D6D3B] shrink-0" aria-hidden="true" />
                  <span>15-Day Resize</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Below Buy Box: Editorial KAYA Craftsmanship Dossier */}
        <section
          aria-labelledby="kaya-specs-heading"
          className="mt-14 sm:mt-20 pt-10 sm:pt-12 border-t border-[#E5DDD2] px-4 sm:px-0"
        >
          <div className="max-w-[54ch]">
            <h2
              id="kaya-specs-heading"
              className="font-editorial text-[28px] sm:text-[34px] font-medium text-[#1A1817]"
            >
              KAYA Craftsmanship
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#5C5550]">
              Material specifications, assay purity, and studio care dossier for {product.name}.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                Metal Purity &amp; Hallmark
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#1A1817]">
                {product.craftSpecs.purityByFinish[selectedFinish]}
              </p>
            </div>

            <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                Stone Cut &amp; Dimensions
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#1A1817]">
                {product.craftSpecs.stoneCutAndDimensions}
              </p>
            </div>

            <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                Estimated Metal Weight
              </p>
              <p className="mt-2 text-[22px] font-editorial font-medium text-[#1A1817] tabular-nums">
                {calculatedWeight}
              </p>
              <p className="mt-1 text-[12px] text-[#5C5550]">
                {product.hasRingSizes && selectedSizeIndex !== null
                  ? `Calibrated for ${formatRingSizeLabel(selectedSizeIndex, currency)} in ${selectedFinish}`
                  : `Standard studio specification in ${selectedFinish}`}
              </p>
            </div>

            <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-5 sm:col-span-1 lg:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                Care Notes
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#1A1817]">
                {product.craftSpecs.careNotes}
              </p>
            </div>

            <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
                Packaging &amp; Provenance
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#1A1817]">
                {product.craftSpecs.packagingDetails}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
