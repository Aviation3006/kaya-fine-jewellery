export type Currency = 'INR' | 'USD';

export type CategoryFilter = 'All' | 'Rings' | 'Necklaces' | 'Earrings';

export type ProductCategory = Exclude<CategoryFilter, 'All'>;

export type MetalFinish = '18K Yellow Gold' | '18K Rose Gold' | '925 Sterling Silver';

export type StockStatus = 'in_stock' | 'low_stock' | 'sold_out';

export type AppView =
  | 'home'
  | 'product'
  | 'checkout'
  | 'confirmation'
  | 'account'
  | 'wishlist';

export interface RingSizeSpec {
  index: number;
  inSize: '10' | '12' | '14' | '16' | '18';
  usSize: '5' | '6' | '7' | '8' | '9';
  diameterMm: number;
  circumferenceMm: number;
  weightMultiplier: number;
}

export interface SizeStockInfo {
  status: StockStatus;
  count: number;
}

export interface CraftSpecs {
  purityByFinish: Record<MetalFinish, string>;
  stoneCutAndDimensions: string;
  baseWeightGrams: number;
  careNotes: string;
  packagingDetails: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  metalTag: string;
  priceINR: number;
  priceUSD: number;
  images: Record<MetalFinish, string>;
  tagline: string;
  description: string;
  craftDetail: string;
  finishes: MetalFinish[];
  hasRingSizes: boolean;
  inventoryBySize?: Record<number, SizeStockInfo>;
  nonRingDetail?: string;
  nonRingStock?: SizeStockInfo;
  craftSpecs: CraftSpecs;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  finish: MetalFinish;
  sizeIndex: number | null;
  quantity: number;
}

export type DeliveryMethodId = 'insured_express' | 'white_glove';

export type PaymentMethodId =
  | 'card'
  | 'upi'
  | 'cod'
  | 'apple_pay'
  | 'paypal';

export type UpiAppOption = 'gpay' | 'phonepe' | 'paytm' | 'custom';

export type CardNetwork = 'Visa' | 'Mastercard' | 'Amex' | 'RuPay' | null;

export interface RegisteredUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  createdAt: string;
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  finish: MetalFinish;
  image: string;
  sizeIndex: number | null;
  nonRingDetail?: string;
  quantity: number;
  unitPrice: number;
}

export interface ShippingSnapshot {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  streetAddress: string;
  apartment: string;
  city: string;
  stateRegion: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  orderId: string;
  userEmail: string | null;
  placedAtIso: string;
  placedAtDisplay: string;
  status: string;
  currency: Currency;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  deliveryMethodLabel: string;
  shippingFee: number;
  total: number;
  paymentSummary: string;
  isCashOnDelivery: boolean;
  shipping: ShippingSnapshot;
  estimatedDelivery: string;
}
