import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  ChevronDown,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import {
  COUNTRIES,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_INSURED_SHIPPING,
  WHITE_GLOVE_SHIPPING,
} from '../data/catalog';
import type {
  CartItem,
  Currency,
  DeliveryMethodId,
  OrderRecord,
  PaymentMethodId,
  Product,
  RegisteredUser,
  UpiAppOption,
} from '../types/store';
import {
  formatPrice,
  formatRingSizeLabel,
  getEstimatedDeliveryRange,
  getProductPrice,
} from '../utils/format';
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiryInput,
  getPromoDiscountRate,
  validateCardExpiry,
  validateCardNumber,
  validateCvv,
  validateEmail,
  validatePhone,
  validateUpiId,
} from '../utils/payment';

interface CheckoutPageProps {
  items: CartItem[];
  products: Product[];
  currency: Currency;
  currentUser: RegisteredUser | null;
  nextOrderNumber: number;
  onBackToCollection: () => void;
  onOpenSignIn: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

type FieldErrors = Partial<Record<string, string>>;

const UPI_APPS: Array<{ id: UpiAppOption; label: string }> = [
  { id: 'gpay', label: 'GPay' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytm', label: 'Paytm' },
  { id: 'custom', label: 'Enter UPI ID' },
];

export function CheckoutPage({
  items,
  products,
  currency,
  currentUser,
  nextOrderNumber,
  onBackToCollection,
  onOpenSignIn,
  onOrderComplete,
}: CheckoutPageProps) {
  // CRITICAL: Every single form input starts completely blank ("") on load
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('insured_express');

  // Payment state — Credit / Debit Card default; blank inputs
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [billingCityPostal, setBillingCityPostal] = useState('');

  const [upiMode, setUpiMode] = useState<UpiAppOption>('gpay');
  const [upiId, setUpiId] = useState('');

  // Promo code inside Order Summary
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo?.({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Reset currency-exclusive payment method gracefully when toggling INR <-> USD
  useEffect(() => {
    if (currency === 'INR' && (paymentMethod === 'apple_pay' || paymentMethod === 'paypal')) {
      setPaymentMethod('card');
    }
    if (currency === 'USD' && (paymentMethod === 'upi' || paymentMethod === 'cod')) {
      setPaymentMethod('card');
    }
  }, [currency, paymentMethod]);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const detailedItems = items
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      return {
        item,
        product,
        unitPrice: getProductPrice(product, currency),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalCount = detailedItems.reduce((sum, entry) => sum + entry.item.quantity, 0);
  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.item.quantity,
    0,
  );
  const discountRate = appliedPromo ? getPromoDiscountRate(appliedPromo) : 0;
  const discountAmount = Math.round(subtotal * discountRate * 100) / 100;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const threshold = FREE_SHIPPING_THRESHOLD[currency];
  const expressFee =
    subtotal === 0 || subtotal >= threshold ? 0 : STANDARD_INSURED_SHIPPING[currency];
  const whiteGloveFee = WHITE_GLOVE_SHIPPING[currency];
  const shippingFee = deliveryMethod === 'white_glove' ? whiteGloveFee : expressFee;
  const total = discountedSubtotal + shippingFee;

  const cardDigits = cardNumber.replace(/\D/g, '');
  const detectedNetwork = detectCardNetwork(cardDigits);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Enter a promo code.');
      return;
    }
    if (getPromoDiscountRate(code) > 0) {
      setAppliedPromo(code);
      setPromoError(null);
      setPromoInput('');
    } else {
      setPromoError('Promo code not recognized.');
    }
  };

  const buildPaymentSummary = (): { summary: string; isCod: boolean } => {
    if (paymentMethod === 'card') {
      const last4 = cardDigits.slice(-4);
      const net = detectedNetwork ?? 'Card';
      return { summary: `${net} ending in ${last4}`, isCod: false };
    }
    if (paymentMethod === 'upi') {
      if (upiMode === 'custom') {
        return { summary: `UPI (${upiId.trim()})`, isCod: false };
      }
      const names: Record<Exclude<UpiAppOption, 'custom'>, string> = {
        gpay: 'GPay UPI',
        phonepe: 'PhonePe UPI',
        paytm: 'Paytm UPI',
      };
      return { summary: names[upiMode], isCod: false };
    }
    if (paymentMethod === 'cod') {
      return { summary: 'Cash on Delivery', isCod: true };
    }
    if (paymentMethod === 'apple_pay') {
      return { summary: 'Apple Pay Express', isCod: false };
    }
    return { summary: 'PayPal Checkout', isCod: false };
  };

  const validateForm = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    if (!validateEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (!validatePhone(phone)) nextErrors.phone = 'Enter a valid phone number.';
    if (!firstName.trim()) nextErrors.firstName = 'Enter a first name.';
    if (!lastName.trim()) nextErrors.lastName = 'Enter a last name.';
    if (!streetAddress.trim()) nextErrors.streetAddress = 'Enter a street address.';
    if (!city.trim()) nextErrors.city = 'Enter a city.';
    if (!stateRegion.trim()) nextErrors.stateRegion = 'Enter a state or region.';
    if (!postalCode.trim()) nextErrors.postalCode = 'Enter a postal or PIN code.';
    if (!country) nextErrors.country = 'Select a country or region.';

    if (paymentMethod === 'card') {
      const cardErr = validateCardNumber(cardNumber);
      if (cardErr) nextErrors.cardNumber = cardErr;
      if (!cardName.trim()) nextErrors.cardName = 'Enter the name on card.';
      const expErr = validateCardExpiry(cardExpiry);
      if (expErr) nextErrors.cardExpiry = expErr;
      const cvvErr = validateCvv(cardCvv, detectedNetwork);
      if (cvvErr) nextErrors.cardCvv = cvvErr;

      if (!billingSame) {
        if (!billingAddress.trim()) nextErrors.billingAddress = 'Enter billing street address.';
        if (!billingCityPostal.trim()) {
          nextErrors.billingCityPostal = 'Enter billing city and postal code.';
        }
      }
    }

    if (paymentMethod === 'upi' && upiMode === 'custom' && !validateUpiId(upiId)) {
      nextErrors.upiId = 'Enter a valid UPI ID (e.g., name@bank).';
    }

    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isProcessing || detailedItems.length === 0) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsProcessing(true);

    const { summary, isCod } = buildPaymentSummary();
    const deliveryLabel =
      deliveryMethod === 'white_glove'
        ? 'White-Glove Priority Delivery'
        : 'Insured Express Courier';

    const orderRecord: OrderRecord = {
      orderId: `#KY-${nextOrderNumber}`,
      userEmail: currentUser?.email ?? null,
      placedAtIso: new Date().toISOString(),
      placedAtDisplay: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
      status: isCod ? 'Confirmed · Pay on Delivery' : 'Confirmed · Dispatches in 24h',
      currency,
      items: detailedItems.map(({ item, product, unitPrice }) => ({
        productId: product.id,
        productName: product.name,
        finish: item.finish,
        image: product.images[item.finish],
        sizeIndex: item.sizeIndex,
        nonRingDetail: product.nonRingDetail,
        quantity: item.quantity,
        unitPrice,
      })),
      subtotal,
      discountCode: appliedPromo,
      discountAmount,
      deliveryMethodLabel: deliveryLabel,
      shippingFee,
      total,
      paymentSummary: summary,
      isCashOnDelivery: isCod,
      shipping: {
        email: email.trim(),
        phone: phone.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        streetAddress: streetAddress.trim(),
        apartment: apartment.trim(),
        city: city.trim(),
        stateRegion: stateRegion.trim(),
        postalCode: postalCode.trim(),
        country,
      },
      estimatedDelivery: getEstimatedDeliveryRange(
        currency,
        deliveryMethod === 'white_glove',
      ),
    };

    timerRef.current = window.setTimeout(() => {
      setIsProcessing(false);
      onOrderComplete(orderRecord);
    }, 900);
  };

  if (detailedItems.length === 0) {
    return (
      <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)] flex items-center justify-center px-4">
        <div className="max-w-[440px] w-full rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-8 text-center">
          <h1 className="font-editorial text-3xl font-medium text-[#1A1817]">
            Your bag is empty
          </h1>
          <p className="mt-2 text-[13.5px] text-[#5C5550]">
            Add a piece from the collection before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={onBackToCollection}
            className="mt-6 px-6 py-3 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[13.5px] font-medium cursor-pointer"
          >
            Return to Collection
          </button>
        </div>
      </div>
    );
  }

  const renderOrderSummaryContent = () => (
    <div className="space-y-4">
      <ul className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
        {detailedItems.map(({ item, product, unitPrice }) => (
          <li key={item.cartKey} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-14 h-16 shrink-0">
                <div className="w-full h-full rounded-lg bg-[#FAF8F5] border border-[#E5DDD2] overflow-hidden">
                  <img
                    src={product.images[item.finish]}
                    alt={`${product.name} in ${item.finish}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center tabular-nums ring-2 ring-[#F2EDE6]">
                  {item.quantity}
                </span>
              </div>

              <div className="min-w-0">
                <p className="font-editorial text-[19px] leading-tight font-medium text-[#1A1817] truncate">
                  {product.name}
                </p>
                <p className="text-[11.5px] text-[#5C5550] mt-0.5">{item.finish}</p>
                <p className="text-[11.5px] text-[#8D6D3B] font-medium tabular-nums">
                  {item.sizeIndex !== null
                    ? formatRingSizeLabel(item.sizeIndex, currency)
                    : product.nonRingDetail}
                </p>
              </div>
            </div>

            <span className="text-[13.5px] font-semibold text-[#1A1817] tabular-nums shrink-0">
              {formatPrice(unitPrice * item.quantity, currency)}
            </span>
          </li>
        ))}
      </ul>

      {/* Promo Code */}
      <div className="pt-4 border-t border-[#DED5C8] space-y-2">
        {appliedPromo ? (
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#EDF3EE] border border-[#355943]/25 text-[#264633] text-[12px] font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{appliedPromo} (10% welcome discount)</span>
            </span>
            <button
              type="button"
              onClick={() => setAppliedPromo(null)}
              aria-label="Remove promo code"
              className="p-0.5 hover:text-[#1A1817] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                autoComplete="off"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value);
                  if (promoError) setPromoError(null);
                }}
                placeholder="Promo code (e.g. KAYA10)"
                aria-label="Promo code"
                className="flex-1 rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3 py-2 text-[12.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 rounded-lg border border-[#1A1817] bg-[#1A1817] text-[#FAF8F5] text-[12px] font-medium hover:bg-[#2C2826] transition-colors cursor-pointer shrink-0"
              >
                Apply
              </button>
            </div>
            {promoError && (
              <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                {promoError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Totals Breakdown */}
      <div className="pt-4 border-t border-[#DED5C8] space-y-2 text-[13px]">
        <div className="flex justify-between text-[#5C5550]">
          <span>Subtotal</span>
          <span className="tabular-nums font-medium text-[#1A1817]">
            {formatPrice(subtotal, currency)}
          </span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-[#264633]">
            <span>Discount ({appliedPromo})</span>
            <span className="tabular-nums font-medium">
              -{formatPrice(discountAmount, currency)}
            </span>
          </div>
        )}

        <div className="flex justify-between text-[#5C5550]">
          <span>
            {deliveryMethod === 'white_glove'
              ? 'White-Glove Priority'
              : 'Insured Express Courier'}
          </span>
          <span className="tabular-nums font-medium text-[#1A1817]">
            {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee, currency)}
          </span>
        </div>

        <div className="pt-3 border-t border-[#DED5C8] flex items-baseline justify-between">
          <span className="text-[15px] font-semibold text-[#1A1817]">Total</span>
          <div className="text-right">
            <span className="text-[11px] text-[#5C5550] mr-1.5">{currency}</span>
            <span className="text-[20px] font-semibold text-[#1A1817] tabular-nums">
              {formatPrice(total, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)]">
      {/* Top Distraction-Free Checkout Header */}
      <div className="border-b border-[#E5DDD2] bg-[#FAF8F5]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToCollection}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1A1817] hover:text-[#8D6D3B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5C5550]">
            <Lock className="w-3.5 h-3.5 text-[#8D6D3B]" aria-hidden="true" />
            <span>Encrypted Checkout</span>
          </span>
        </div>
      </div>

      {/* Mobile Collapsible Order Summary */}
      <div className="lg:hidden border-b border-[#E5DDD2] bg-[#F2EDE6]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1A1817]">
            <span>{mobileSummaryOpen ? 'Hide' : 'Show'} Order Summary</span>
            <span className="text-[#5C5550] tabular-nums">({totalCount})</span>
            <ChevronDown
              className={`w-4 h-4 text-[#5C5550] transition-transform ${
                mobileSummaryOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
          <span className="text-[15px] font-semibold text-[#1A1817] tabular-nums">
            {formatPrice(total, currency)}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="px-4 pb-5 pt-2 border-t border-[#DED5C8]">
            {renderOrderSummaryContent()}
          </div>
        )}
      </div>

      {/* Main 2-Column Luxury Checkout Grid */}
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 items-start">
          {/* LEFT: Checkout Form (All blank on load) */}
          <form onSubmit={handleSubmit} autoComplete="off" noValidate className="space-y-8">
            {/* 1. Contact Information */}
            <section aria-labelledby="checkout-contact-heading" className="space-y-4">
              <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#E5DDD2]">
                <h1
                  id="checkout-contact-heading"
                  className="font-editorial text-[26px] font-medium text-[#1A1817]"
                >
                  1. Contact Information
                </h1>

                {currentUser ? (
                  <span className="text-[11.5px] font-medium text-[#264633] bg-[#EDF3EE] px-2.5 py-1 rounded-full">
                    Signed in as {currentUser.fullName}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="text-[12px] font-medium text-[#8D6D3B] hover:text-[#1A1817] underline underline-offset-4 cursor-pointer"
                  >
                    Have an account? Sign in
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="chk-email"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError('email');
                    }}
                    placeholder="you@domain.com"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="chk-phone"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Phone Number (Dispatch Alerts)
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError('phone');
                    }}
                    placeholder="+91 98000 00000"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Shipping Address */}
            <section aria-labelledby="checkout-shipping-heading" className="space-y-4">
              <h2
                id="checkout-shipping-heading"
                className="font-editorial text-[26px] font-medium text-[#1A1817] pb-2 border-b border-[#E5DDD2]"
              >
                2. Shipping Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="chk-first-name"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    First Name
                  </label>
                  <input
                    id="chk-first-name"
                    type="text"
                    autoComplete="off"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearError('firstName');
                    }}
                    placeholder="First name"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.firstName && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="chk-last-name"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Last Name
                  </label>
                  <input
                    id="chk-last-name"
                    type="text"
                    autoComplete="off"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearError('lastName');
                    }}
                    placeholder="Last name"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.lastName && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="chk-street"
                  className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                >
                  Street Address
                </label>
                <input
                  id="chk-street"
                  type="text"
                  autoComplete="off"
                  value={streetAddress}
                  onChange={(e) => {
                    setStreetAddress(e.target.value);
                    clearError('streetAddress');
                  }}
                  placeholder="House number and street name"
                  className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                />
                {errors.streetAddress && (
                  <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                    {errors.streetAddress}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="chk-apt"
                  className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                >
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  id="chk-apt"
                  type="text"
                  autoComplete="off"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Apartment, floor, or landmark"
                  className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="chk-city"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    autoComplete="off"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      clearError('city');
                    }}
                    placeholder="City"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.city && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="chk-state"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    State / Region
                  </label>
                  <input
                    id="chk-state"
                    type="text"
                    autoComplete="off"
                    value={stateRegion}
                    onChange={(e) => {
                      setStateRegion(e.target.value);
                      clearError('stateRegion');
                    }}
                    placeholder="State or province"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.stateRegion && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.stateRegion}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="chk-postal"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Postal / PIN Code
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    autoComplete="off"
                    value={postalCode}
                    onChange={(e) => {
                      setPostalCode(e.target.value);
                      clearError('postalCode');
                    }}
                    placeholder="PIN or ZIP code"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.postalCode}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="chk-country"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Country
                  </label>
                  <select
                    id="chk-country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      clearError('country');
                    }}
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] focus:border-[#B08D57] focus:outline-none"
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                      {errors.country}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 3. Delivery Method */}
            <section aria-labelledby="checkout-delivery-heading" className="space-y-3.5">
              <h2
                id="checkout-delivery-heading"
                className="font-editorial text-[26px] font-medium text-[#1A1817] pb-2 border-b border-[#E5DDD2]"
              >
                3. Delivery Method
              </h2>

              <div role="radiogroup" aria-label="Delivery method" className="space-y-2.5">
                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'insured_express'}
                  onClick={() => setDeliveryMethod('insured_express')}
                  className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    deliveryMethod === 'insured_express'
                      ? 'border-[#1A1817] bg-[#F2EDE6]'
                      : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                  }`}
                >
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1A1817]">
                      Insured Express Courier
                    </p>
                    <p className="text-[12px] text-[#5C5550] mt-0.5">
                      Tamper-evident sealed dispatch · {getEstimatedDeliveryRange(currency, false)}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#1A1817] tabular-nums shrink-0">
                    {expressFee === 0 ? 'Complimentary' : formatPrice(expressFee, currency)}
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'white_glove'}
                  onClick={() => setDeliveryMethod('white_glove')}
                  className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    deliveryMethod === 'white_glove'
                      ? 'border-[#1A1817] bg-[#F2EDE6]'
                      : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                  }`}
                >
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1A1817]">
                      White-Glove Priority Delivery
                    </p>
                    <p className="text-[12px] text-[#5C5550] mt-0.5">
                      Dedicated armored hand-delivery with signature ·{' '}
                      {getEstimatedDeliveryRange(currency, true)}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#1A1817] tabular-nums shrink-0">
                    {formatPrice(whiteGloveFee, currency)}
                  </span>
                </button>
              </div>
            </section>

            {/* 4. Payment */}
            <section aria-labelledby="checkout-payment-heading" className="space-y-4">
              <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#E5DDD2]">
                <h2
                  id="checkout-payment-heading"
                  className="font-editorial text-[26px] font-medium text-[#1A1817]"
                >
                  4. Payment
                </h2>
                <span className="text-[11.5px] text-[#5C5550]">
                  All transactions encrypted via TLS
                </span>
              </div>

              <div role="radiogroup" aria-label="Payment method" className="space-y-3">
                {/* Credit / Debit Card (Default) */}
                <div
                  className={`rounded-xl border transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-[#1A1817] bg-[#F2EDE6]'
                      : 'border-[#E5DDD2] bg-[#FAF8F5]'
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'card'}
                    onClick={() => setPaymentMethod('card')}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                      <span className="text-[13.5px] font-semibold text-[#1A1817]">
                        Credit / Debit Card
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#5C5550]">
                      Visa · Mastercard · Amex · RuPay
                    </span>
                  </button>

                  {paymentMethod === 'card' && (
                    <div className="px-4 pb-4 pt-2 border-t border-[#DED5C8] space-y-3.5">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="chk-card-number"
                            className="text-[12px] font-medium text-[#1A1817]"
                          >
                            Card Number
                          </label>
                          {detectedNetwork && (
                            <span
                              data-testid="card-network-badge"
                              className="px-2 py-0.5 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[10.5px] font-semibold tracking-wide"
                            >
                              {detectedNetwork}
                            </span>
                          )}
                        </div>
                        <input
                          id="chk-card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={cardNumber}
                          onChange={(e) => {
                            setCardNumber(formatCardNumber(e.target.value));
                            clearError('cardNumber');
                          }}
                          placeholder="1234 5678 9012 3456"
                          className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                        />
                        {errors.cardNumber && (
                          <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                            {errors.cardNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="chk-card-name"
                          className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                        >
                          Name on Card
                        </label>
                        <input
                          id="chk-card-name"
                          type="text"
                          autoComplete="off"
                          value={cardName}
                          onChange={(e) => {
                            setCardName(e.target.value);
                            clearError('cardName');
                          }}
                          placeholder="Cardholder full name"
                          className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                        />
                        {errors.cardName && (
                          <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                            {errors.cardName}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="chk-card-expiry"
                            className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                          >
                            Expiry (MM / YY)
                          </label>
                          <input
                            id="chk-card-expiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={cardExpiry}
                            onChange={(e) => {
                              setCardExpiry(formatExpiryInput(e.target.value));
                              clearError('cardExpiry');
                            }}
                            placeholder="MM / YY"
                            className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                          />
                          {errors.cardExpiry && (
                            <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                              {errors.cardExpiry}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="chk-card-cvv"
                            className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                          >
                            CVV
                          </label>
                          <input
                            id="chk-card-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            autoComplete="off"
                            value={cardCvv}
                            onChange={(e) => {
                              setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                              clearError('cardCvv');
                            }}
                            placeholder={detectedNetwork === 'Amex' ? '4 digits' : '3 digits'}
                            className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                          />
                          {errors.cardCvv && (
                            <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                              {errors.cardCvv}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Billing Address Same as Shipping Toggle */}
                      <div className="pt-1">
                        <label className="inline-flex items-center gap-2.5 text-[12.5px] text-[#1A1817] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={billingSame}
                            onChange={(e) => setBillingSame(e.target.checked)}
                            className="w-4 h-4 accent-[#1A1817] rounded"
                          />
                          <span>Billing address same as shipping address</span>
                        </label>
                      </div>

                      {!billingSame && (
                        <div className="pt-2 space-y-3 border-t border-[#DED5C8]">
                          <div>
                            <label
                              htmlFor="chk-billing-addr"
                              className="block text-[12px] font-medium text-[#1A1817] mb-1"
                            >
                              Billing Street Address
                            </label>
                            <input
                              id="chk-billing-addr"
                              type="text"
                              autoComplete="off"
                              value={billingAddress}
                              onChange={(e) => {
                                setBillingAddress(e.target.value);
                                clearError('billingAddress');
                              }}
                              placeholder="Billing street address"
                              className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2 text-[13px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                            />
                            {errors.billingAddress && (
                              <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                                {errors.billingAddress}
                              </p>
                            )}
                          </div>
                          <div>
                            <label
                              htmlFor="chk-billing-city"
                              className="block text-[12px] font-medium text-[#1A1817] mb-1"
                            >
                              Billing City &amp; Postal Code
                            </label>
                            <input
                              id="chk-billing-city"
                              type="text"
                              autoComplete="off"
                              value={billingCityPostal}
                              onChange={(e) => {
                                setBillingCityPostal(e.target.value);
                                clearError('billingCityPostal');
                              }}
                              placeholder="City and postal code"
                              className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2 text-[13px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                            />
                            {errors.billingCityPostal && (
                              <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                                {errors.billingCityPostal}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* INR Mode: UPI & Cash on Delivery */}
                {currency === 'INR' ? (
                  <>
                    <div
                      className={`rounded-xl border transition-colors ${
                        paymentMethod === 'upi'
                          ? 'border-[#1A1817] bg-[#F2EDE6]'
                          : 'border-[#E5DDD2] bg-[#FAF8F5]'
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentMethod === 'upi'}
                        onClick={() => setPaymentMethod('upi')}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Smartphone className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                          <span className="text-[13.5px] font-semibold text-[#1A1817]">UPI</span>
                        </div>
                        <span className="text-[11px] font-medium text-[#5C5550]">
                          GPay · PhonePe · Paytm · UPI ID
                        </span>
                      </button>

                      {paymentMethod === 'upi' && (
                        <div className="px-4 pb-4 pt-2 border-t border-[#DED5C8] space-y-3">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {UPI_APPS.map((app) => {
                              const active = upiMode === app.id;
                              return (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => {
                                    setUpiMode(app.id);
                                    clearError('upiId');
                                  }}
                                  className={`py-2 px-1.5 rounded-lg border text-[11.5px] font-semibold transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#1A1817] border-[#1A1817] text-[#FAF8F5]'
                                      : 'bg-[#FAF8F5] border-[#D8CFC2] text-[#1A1817] hover:border-[#B08D57]'
                                  }`}
                                >
                                  {app.label}
                                </button>
                              );
                            })}
                          </div>

                          {upiMode === 'custom' && (
                            <div>
                              <label
                                htmlFor="chk-upi-id"
                                className="block text-[12px] font-medium text-[#1A1817] mb-1"
                              >
                                UPI ID / VPA
                              </label>
                              <input
                                id="chk-upi-id"
                                type="text"
                                autoComplete="off"
                                value={upiId}
                                onChange={(e) => {
                                  setUpiId(e.target.value);
                                  clearError('upiId');
                                }}
                                placeholder="name@bank"
                                className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                              />
                              {errors.upiId && (
                                <p role="alert" className="mt-1 text-[11.5px] text-[#991B1B]">
                                  {errors.upiId}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'cod'}
                      onClick={() => setPaymentMethod('cod')}
                      className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between text-left transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-[#1A1817] bg-[#F2EDE6]'
                          : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Banknote className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#1A1817]">
                            Cash on Delivery
                          </p>
                          <p className="text-[11.5px] text-[#5C5550]">
                            Pay by cash or UPI at your doorstep
                          </p>
                        </div>
                      </div>
                    </button>
                  </>
                ) : (
                  /* USD Mode: Apple Pay & PayPal */
                  <>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'apple_pay'}
                      onClick={() => setPaymentMethod('apple_pay')}
                      className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between text-left transition-colors cursor-pointer ${
                        paymentMethod === 'apple_pay'
                          ? 'border-[#1A1817] bg-[#F2EDE6]'
                          : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Smartphone className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#1A1817]">Apple Pay</p>
                          <p className="text-[11.5px] text-[#5C5550]">Express biometric wallet</p>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'paypal'}
                      onClick={() => setPaymentMethod('paypal')}
                      className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between text-left transition-colors cursor-pointer ${
                        paymentMethod === 'paypal'
                          ? 'border-[#1A1817] bg-[#F2EDE6]'
                          : 'border-[#E5DDD2] bg-[#FAF8F5] hover:border-[#B08D57]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Wallet className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#1A1817]">PayPal</p>
                          <p className="text-[11.5px] text-[#5C5550]">Pay with your PayPal balance</p>
                        </div>
                      </div>
                    </button>
                  </>
                )}
              </div>
            </section>

            {/* Submit Button */}
            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 px-6 rounded-full bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] active:scale-[0.98] disabled:opacity-80 text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer tabular-nums"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#D2B480]" aria-hidden="true" />
                    <span>Confirming Order...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#D2B480]" aria-hidden="true" />
                    <span>
                      {paymentMethod === 'cod'
                        ? `Place Order — ${formatPrice(total, currency)}`
                        : `Pay Now — ${formatPrice(total, currency)}`}
                    </span>
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#5C5550]">
                <ShieldCheck className="w-4 h-4 text-[#8D6D3B]" aria-hidden="true" />
                <span>Every shipment is fully insured until signature upon delivery</span>
              </p>
            </div>
          </form>

          {/* RIGHT: Sticky Desktop Order Summary */}
          <aside
            aria-label="Order summary"
            className="hidden lg:block lg:sticky lg:top-[116px] rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-6"
          >
            <h2 className="font-editorial text-[24px] font-medium text-[#1A1817] pb-4 border-b border-[#DED5C8]">
              Order Summary
            </h2>
            <div className="pt-4">{renderOrderSummaryContent()}</div>
          </aside>
        </div>
      </div>
    </div>
  );
}
