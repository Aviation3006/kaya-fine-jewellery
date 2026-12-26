import { Award, ShieldCheck, Truck } from 'lucide-react';

export function TheCraftSection() {
  return (
    <section
      id="the-craft"
      className="border-t border-[#E5DDD2] bg-[#FAF8F5]"
      aria-labelledby="the-craft-heading"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-[54ch]">
          <h2
            id="the-craft-heading"
            className="font-editorial text-[32px] sm:text-[40px] leading-[1.08] font-medium text-[#1A1817]"
          >
            KAYA Craftsmanship
          </h2>
          <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[#5C5550]">
            Every KAYA silhouette is cast to order in small batches using recycled precious metals, conflict-free lab diamonds, and natural Zambian emeralds.
          </p>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="border-t border-[#D8CFC2] pt-5">
            <ShieldCheck className="w-5 h-5 text-[#8D6D3B]" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="mt-3 font-editorial text-[22px] font-medium text-[#1A1817]">
              BIS 750 &amp; 925 Hallmarked
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C5550]">
              Solid 18K yellow and rose gold carry laser-engraved BIS 750 hallmarks. Vermeil pieces use a thick 2.5-micron 18K coat over 925 sterling silver.
            </p>
          </div>

          <div className="border-t border-[#D8CFC2] pt-5">
            <Award className="w-5 h-5 text-[#8D6D3B]" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="mt-3 font-editorial text-[22px] font-medium text-[#1A1817]">
              Calibrated Comfort Fit
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C5550]">
              Interior ring shanks are softly rounded and measured to 0.1 mm tolerances across Indian sizes 10–18 and US sizes 5–9.
            </p>
          </div>

          <div className="border-t border-[#D8CFC2] pt-5">
            <Truck className="w-5 h-5 text-[#8D6D3B]" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="mt-3 font-editorial text-[22px] font-medium text-[#1A1817]">
              Insured Velvet Dispatch
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C5550]">
              Each piece arrives in a suede-lined velvet travel case with an assay certificate, care cloth, and 15-day complimentary resize exchange.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
