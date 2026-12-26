import { useState } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import type { OrderRecord, RegisteredUser } from '../types/store';
import { formatPrice, formatRingSizeLabel } from '../utils/format';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  currentUser: RegisteredUser | null;
  onContinueShopping: () => void;
  onViewOrderHistory: () => void;
}

export function OrderConfirmationView({
  order,
  currentUser,
  onContinueShopping,
  onViewOrderHistory,
}: OrderConfirmationViewProps) {
  const [showDispatchReceipt, setShowDispatchReceipt] = useState(false);

  return (
    <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)] py-10 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[780px] mx-auto space-y-8">
        {/* Calm Editorial Confirmation Header */}
        <div className="text-center space-y-2.5 pb-6 border-b border-[#E5DDD2]">
          <div className="w-12 h-12 rounded-full bg-[#EDF3EE] border border-[#355943]/25 text-[#264633] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" strokeWidth={1.7} />
          </div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#8D6D3B] tabular-nums">
            Order {order.orderId}
          </p>
          <h1 className="font-editorial text-[36px] sm:text-[44px] leading-tight font-medium text-[#1A1817]">
            Thank you, {order.shipping.firstName}
          </h1>
          <p className="text-[14px] text-[#5C5550] max-w-[52ch] mx-auto leading-relaxed">
            A confirmation receipt and live WhatsApp dispatch alerts have been queued for{' '}
            <span className="font-medium text-[#1A1817]">{order.shipping.phone}</span> /{' '}
            <span className="font-medium text-[#1A1817]">{order.shipping.email}</span>.
          </p>

          {/* Subtle Collapsed Link for Dispatch Receipt */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowDispatchReceipt((prev) => !prev)}
              aria-expanded={showDispatchReceipt}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#8D6D3B] hover:text-[#1A1817] underline underline-offset-4 cursor-pointer"
            >
              <span>Preview dispatch receipt</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showDispatchReceipt ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {showDispatchReceipt && (
              <div className="mt-3 max-w-[460px] mx-auto rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-4 text-left text-[12px] text-[#5C5550] leading-relaxed space-y-1.5">
                <p className="font-semibold text-[#1A1817]">
                  KAYA Fine Jewellery · Dispatch Notice {order.orderId}
                </p>
                <p>
                  Dear {order.shipping.firstName}, your order ({order.items.length}{' '}
                  {order.items.length === 1 ? 'piece' : 'pieces'}) is confirmed via{' '}
                  {order.paymentSummary}. Insured tracking updates will be sent to{' '}
                  {order.shipping.phone} upon courier handoff. Estimated arrival:{' '}
                  {order.estimatedDelivery}.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Customer, Address & Payment Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
              Customer
            </p>
            <p className="mt-1.5 text-[13.5px] font-medium text-[#1A1817]">
              {order.shipping.firstName} {order.shipping.lastName}
            </p>
            <p className="text-[12px] text-[#5C5550] mt-0.5">{order.shipping.email}</p>
            <p className="text-[12px] text-[#5C5550] tabular-nums">{order.shipping.phone}</p>
          </div>

          <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
              Shipping Address
            </p>
            <p className="mt-1.5 text-[13px] text-[#1A1817] leading-snug">
              {order.shipping.streetAddress}
              {order.shipping.apartment ? `, ${order.shipping.apartment}` : ''}
            </p>
            <p className="text-[12px] text-[#5C5550] mt-0.5">
              {order.shipping.city}, {order.shipping.stateRegion} {order.shipping.postalCode}
            </p>
            <p className="text-[12px] text-[#5C5550]">{order.shipping.country}</p>
          </div>

          <div className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8D6D3B]">
              Payment &amp; Delivery
            </p>
            <p className="mt-1.5 text-[13.5px] font-medium text-[#1A1817]">
              {order.paymentSummary}
            </p>
            <p className="text-[12px] text-[#5C5550] mt-0.5">{order.deliveryMethodLabel}</p>
            <p className="text-[12px] font-medium text-[#264633] mt-0.5">
              Est. Arrival: {order.estimatedDelivery}
            </p>
          </div>
        </div>

        {/* Itemized Pieces Summary */}
        <div className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-5 sm:p-6 space-y-4">
          <h2 className="font-editorial text-[24px] font-medium text-[#1A1817] pb-3 border-b border-[#DED5C8]">
            Pieces in Your Order
          </h2>

          <ul className="divide-y divide-[#DED5C8]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image}
                    alt={`${item.productName} in ${item.finish}`}
                    className="w-14 h-18 rounded-lg object-cover border border-[#E5DDD2] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-editorial text-[20px] font-medium text-[#1A1817] leading-tight truncate">
                      {item.productName} × {item.quantity}
                    </p>
                    <p className="text-[12px] text-[#5C5550] mt-0.5">{item.finish}</p>
                    <p className="text-[12px] text-[#8D6D3B] font-medium tabular-nums">
                      {item.sizeIndex !== null
                        ? formatRingSizeLabel(item.sizeIndex, order.currency)
                        : item.nonRingDetail}
                    </p>
                  </div>
                </div>

                <span className="text-[14px] font-semibold text-[#1A1817] tabular-nums shrink-0">
                  {formatPrice(item.unitPrice * item.quantity, order.currency)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#DED5C8] space-y-2 text-[13px]">
            <div className="flex justify-between text-[#5C5550]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#1A1817]">
                {formatPrice(order.subtotal, order.currency)}
              </span>
            </div>

            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#264633]">
                <span>Promo ({order.discountCode})</span>
                <span className="tabular-nums font-medium">
                  -{formatPrice(order.discountAmount, order.currency)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-[#5C5550]">
              <span>{order.deliveryMethodLabel}</span>
              <span className="tabular-nums font-medium text-[#1A1817]">
                {order.shippingFee === 0
                  ? 'Complimentary'
                  : formatPrice(order.shippingFee, order.currency)}
              </span>
            </div>

            <div className="pt-2.5 border-t border-[#DED5C8] flex justify-between text-[16px] font-semibold text-[#1A1817]">
              <span>
                {order.isCashOnDelivery ? 'Amount Due on Delivery' : 'Total Paid'}
              </span>
              <span className="tabular-nums">
                {formatPrice(order.total, order.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinueShopping}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>

          <button
            type="button"
            onClick={onViewOrderHistory}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#D4C9B8] bg-[#F2EDE6] text-[#1A1817] hover:border-[#B08D57] text-[13.5px] font-medium transition-colors cursor-pointer"
          >
            {currentUser ? 'View Order History' : 'Sign In to View Orders'}
          </button>
        </div>
      </div>
    </div>
  );
}
