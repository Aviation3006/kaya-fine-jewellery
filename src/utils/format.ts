import { RING_SIZES } from '../data/catalog';
import type { Currency, MetalFinish, Product, RingSizeSpec } from '../types/store';

export function formatPrice(amount: number, currency: Currency): string {
  if (currency === 'INR') {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }
  const rounded = Number.isInteger(amount) ? amount : Number(amount.toFixed(2));
  return `$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getProductPrice(product: Product, currency: Currency): number {
  return currency === 'INR' ? product.priceINR : product.priceUSD;
}

export function getRingSizeSpec(sizeIndex: number): RingSizeSpec | undefined {
  return RING_SIZES.find((s) => s.index === sizeIndex);
}

export function formatRingSizeLabel(sizeIndex: number, currency: Currency): string {
  const spec = getRingSizeSpec(sizeIndex);
  if (!spec) return '';
  return currency === 'INR' ? `IN ${spec.inSize}` : `US ${spec.usSize}`;
}

export function formatRingSizeFull(sizeIndex: number, currency: Currency): string {
  const spec = getRingSizeSpec(sizeIndex);
  if (!spec) return '';
  if (currency === 'INR') {
    return `Size ${spec.inSize} (US ${spec.usSize} · ${spec.diameterMm} mm)`;
  }
  return `Size US ${spec.usSize} (IN ${spec.inSize} · ${spec.diameterMm} mm)`;
}

export function estimateMetalWeightGrams(
  baseGrams: number,
  finish: MetalFinish,
  sizeIndex: number | null,
): string {
  const sizeFactor =
    sizeIndex !== null ? (getRingSizeSpec(sizeIndex)?.weightMultiplier ?? 1) : 1;
  const alloyDensityFactor = finish === '925 Sterling Silver' ? 0.72 : 1;
  const grams = baseGrams * sizeFactor * alloyDensityFactor;
  return `${grams.toFixed(2)} g`;
}

export function getEstimatedDeliveryRange(
  currency: Currency,
  isWhiteGlove = false,
): string {
  const today = new Date();
  const minDays = isWhiteGlove ? 1 : currency === 'INR' ? 2 : 3;
  const maxDays = isWhiteGlove ? 2 : currency === 'INR' ? 4 : 5;

  const start = new Date(today);
  start.setDate(today.getDate() + minDays);

  const end = new Date(today);
  end.setDate(today.getDate() + maxDays);

  const fmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return `${fmt.format(start)} – ${fmt.format(end)}`;
}
