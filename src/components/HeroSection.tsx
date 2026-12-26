import { useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface HeroSectionProps {
  onExploreCollection: () => void;
  onExploreCraft: () => void;
}

export function HeroSection({
  onExploreCollection,
  onExploreCraft,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.08]);

  return (
    <section
      ref={containerRef}
      id="top"
      className="relative w-full overflow-hidden border-b border-[#E5DDD2] bg-[#F2EDE6]"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.05fr] items-stretch">
        {/* Editorial Copy Column */}
        <div className="px-4 sm:px-8 lg:px-12 py-8 sm:py-12 md:py-16 flex flex-col justify-center order-2 md:order-1">
          <h1 className="font-editorial text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.03] tracking-[-0.02em] font-medium text-[#1A1817]">
            Sculpted in solid gold. Made to stay.
          </h1>
          <p className="mt-4 text-[14px] sm:text-[15.5px] leading-relaxed text-[#5C5550] max-w-[44ch]">
            BIS hallmarked 18K yellow gold, warm 18K rose gold, and 925 sterling silver essentials sculpted in small batches for daily wear.
          </p>

          <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreCollection}
              className="inline-flex items-center justify-center bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] active:scale-[0.98] px-6 py-3 rounded-full text-[13px] font-medium tracking-[0.02em] transition-all cursor-pointer whitespace-nowrap"
            >
              Explore the Collection
            </button>
            <button
              type="button"
              onClick={onExploreCraft}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-[#D4C9B8] text-[#1A1817] hover:border-[#B08D57] bg-[#FAF8F5]/75 active:scale-[0.98] text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap"
            >
              <span>The Craft</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-[#8D6D3B]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Full-Bleed Parallax Visual Column */}
        <div className="relative order-1 md:order-2 h-[240px] sm:h-[340px] md:h-[460px] lg:h-[520px] overflow-hidden bg-[#EAE2D6]">
          <motion.img
            src="/images/hero-kaya.jpg"
            alt="KAYA Fine Jewellery 18K yellow gold solitaire and sculpted dome rings resting on travertine limestone"
            style={shouldReduceMotion ? undefined : { y: imageY, scale: imageScale }}
            className="w-full h-full object-cover object-center will-change-transform"
            loading="eager"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1817]/10 via-transparent to-transparent md:bg-gradient-to-r md:from-[#F2EDE6]/15 md:to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
