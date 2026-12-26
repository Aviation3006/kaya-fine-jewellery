import type { Currency, MetalFinish } from '../types/store';
import { estimateMetalWeightGrams, getRingSizeSpec } from '../utils/format';

interface RingSizeVisualizerProps {
  selectedSizeIndex: number | null;
  currency: Currency;
  finish: MetalFinish;
  baseWeightGrams: number;
}

const FINISH_STROKE: Record<MetalFinish, { outer: string; inner: string; fill: string }> = {
  '18K Yellow Gold': {
    outer: '#9F7C44',
    inner: '#C9A86A',
    fill: 'rgba(176, 141, 87, 0.14)',
  },
  '18K Rose Gold': {
    outer: '#A86E5D',
    inner: '#CF9684',
    fill: 'rgba(199, 141, 121, 0.15)',
  },
  '925 Sterling Silver': {
    outer: '#74777C',
    inner: '#A7AAAF',
    fill: 'rgba(154, 158, 164, 0.16)',
  },
};

export function RingSizeVisualizer({
  selectedSizeIndex,
  currency,
  finish,
  baseWeightGrams,
}: RingSizeVisualizerProps) {
  const activeIndex = selectedSizeIndex ?? 1; // Default visual scale reference IN 12 / 16.4 mm
  const spec = getRingSizeSpec(activeIndex)!;
  const isCalibrated = selectedSizeIndex !== null;

  // Map 15.7mm -> 18.5mm into crisp concentric SVG radii (34 -> 48)
  const normalized = (spec.diameterMm - 15.7) / (18.5 - 15.7);
  const innerRadius = 33 + normalized * 14;
  const outerRadius = innerRadius + 6.5;
  const strokeColors = FINISH_STROKE[finish];
  const weightEstimate = estimateMetalWeightGrams(
    baseWeightGrams,
    finish,
    activeIndex,
  );

  return (
    <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#5C5550]">
          True-Scale Band Visualizer
        </span>
        <span className="text-[11.5px] font-medium text-[#8D6D3B] tabular-nums">
          {isCalibrated
            ? currency === 'INR'
              ? `IN ${spec.inSize} · US ${spec.usSize}`
              : `US ${spec.usSize} · IN ${spec.inSize}`
            : 'Select size to calibrate'}
        </span>
      </div>

      <div className="grid grid-cols-[128px_1fr] gap-4 items-center">
        {/* Architectural SVG Ring Silhouette + Caliper Line */}
        <div className="relative h-[120px] rounded-lg bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 120 120"
            className="w-[116px] h-[116px]"
            role="img"
            aria-label={`True-scale band silhouette for ${spec.diameterMm} mm inner diameter`}
          >
            {/* Subtle calibration crosshair */}
            <line
              x1="10"
              y1="60"
              x2="110"
              y2="60"
              stroke="#E5DDD2"
              strokeWidth="0.75"
              strokeDasharray="2 2"
            />
            <line
              x1="60"
              y1="10"
              x2="60"
              y2="110"
              stroke="#E5DDD2"
              strokeWidth="0.75"
              strokeDasharray="2 2"
            />

            {/* Outer Band Ring */}
            <circle
              cx="60"
              cy="60"
              r={outerRadius}
              fill={strokeColors.fill}
              stroke={strokeColors.outer}
              strokeWidth="1.4"
              className="transition-all duration-300 ease-out"
            />

            {/* Inner Bore Ring */}
            <circle
              cx="60"
              cy="60"
              r={innerRadius}
              fill="#FAF8F5"
              stroke={strokeColors.inner}
              strokeWidth="1.2"
              className="transition-all duration-300 ease-out"
            />

            {/* Horizontal Caliper Dimension Line across Inner Diameter */}
            <line
              x1={60 - innerRadius + 2}
              y1="60"
              x2={60 + innerRadius - 2}
              y2="60"
              stroke="#1A1817"
              strokeWidth="1"
              className="transition-all duration-300 ease-out"
            />
            {/* Caliper End Ticks */}
            <line
              x1={60 - innerRadius + 2}
              y1="56"
              x2={60 - innerRadius + 2}
              y2="64"
              stroke="#1A1817"
              strokeWidth="1.1"
              className="transition-all duration-300 ease-out"
            />
            <line
              x1={60 + innerRadius - 2}
              y1="56"
              x2={60 + innerRadius - 2}
              y2="64"
              stroke="#1A1817"
              strokeWidth="1.1"
              className="transition-all duration-300 ease-out"
            />

            {/* Center Diameter Readout Pill */}
            <rect
              x="36"
              y="52"
              width="48"
              height="16"
              rx="8"
              fill="#FAF8F5"
              stroke="#DED5C8"
              strokeWidth="0.75"
            />
            <text
              x="60"
              y="63"
              textAnchor="middle"
              fill="#1A1817"
              fontSize="8.5"
              fontWeight="600"
              className="tabular-nums"
            >
              {spec.diameterMm.toFixed(1)} mm
            </text>
          </svg>
        </div>

        {/* Dynamic Caliper Metrics */}
        <div className="space-y-2 text-[12px]">
          <div className="flex items-center justify-between border-b border-[#E5DDD2] pb-1.5">
            <span className="text-[#5C5550]">Inner Diameter</span>
            <span className="font-semibold text-[#1A1817] tabular-nums">
              {spec.diameterMm.toFixed(1)} mm
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-[#E5DDD2] pb-1.5">
            <span className="text-[#5C5550]">Circumference</span>
            <span className="font-semibold text-[#1A1817] tabular-nums">
              {spec.circumferenceMm.toFixed(1)} mm
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5C5550]">Est. Metal Weight</span>
            <span className="font-semibold text-[#1A1817] tabular-nums">
              {weightEstimate}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
