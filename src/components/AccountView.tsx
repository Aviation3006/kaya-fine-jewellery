import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  Package,
  Trash2,
  User,
} from 'lucide-react';
import type {
  Currency,
  MetalFinish,
  OrderRecord,
  Product,
  RegisteredUser,
} from '../types/store';
import { formatPrice, formatRingSizeLabel, getProductPrice } from '../utils/format';
import { validateEmail, validatePhone } from '../utils/payment';

interface AccountViewProps {
  currentUser: RegisteredUser | null;
  users: RegisteredUser[];
  products: Product[];
  wishlistIds: string[];
  cardFinishes: Record<string, MetalFinish>;
  orders: OrderRecord[];
  currency: Currency;
  returnLabel: string;
  onBack: () => void;
  onSignIn: (user: RegisteredUser) => void;
  onSignUp: (user: RegisteredUser) => void;
  onSignOut: () => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, finish: MetalFinish) => void;
}

export function AccountView({
  currentUser,
  users,
  products,
  wishlistIds,
  cardFinishes,
  orders,
  currency,
  returnLabel,
  onBack,
  onSignIn,
  onSignUp,
  onSignOut,
  onToggleWishlist,
  onOpenProduct,
}: AccountViewProps) {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [activeMemberTab, setActiveMemberTab] = useState<'profile' | 'wishlist' | 'orders'>('profile');

  // Sign In fields — strictly empty by default
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Sign Up fields — strictly empty by default
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpError, setSignUpError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setAuthTab('signin');
      setSignInPassword('');
      setSignUpPassword('');
      setSignInError(null);
      setSignUpError(null);
    }
  }, [currentUser]);

  const handleSignInSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = signInEmail.trim().toLowerCase();
    if (!validateEmail(normalizedEmail)) {
      setSignInError('Enter a valid email address.');
      return;
    }
    if (!signInPassword) {
      setSignInError('Enter your password.');
      return;
    }

    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found) {
      setSignInError('No member account matches that email address.');
      return;
    }
    if (found.password !== signInPassword) {
      setSignInError('Incorrect password. Please try again.');
      return;
    }

    setSignInError(null);
    onSignIn(found);
  };

  const handleSignUpSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim()) {
      setSignUpError('Enter your full name.');
      return;
    }
    const normalizedEmail = signUpEmail.trim().toLowerCase();
    if (!validateEmail(normalizedEmail)) {
      setSignUpError('Enter a valid email address.');
      return;
    }
    if (!validatePhone(phone)) {
      setSignUpError('Enter a valid phone number (7–15 digits).');
      return;
    }
    if (signUpPassword.length < 6) {
      setSignUpError('Password must be at least 6 characters.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setSignUpError('An account with this email already exists. Sign in instead.');
      return;
    }

    const newUser: RegisteredUser = {
      id: `usr_${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: signUpPassword,
      createdAt: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
    };

    setSignUpError(null);
    onSignUp(newUser);
  };

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const memberOrders = currentUser
    ? orders.filter(
        (order) =>
          order.userEmail?.toLowerCase() === currentUser.email.toLowerCase() ||
          order.shipping.email.toLowerCase() === currentUser.email.toLowerCase(),
      )
    : [];

  return (
    <div className="bg-[#FAF8F5] min-h-[calc(100dvh-100px)]">
      <div className="border-b border-[#E5DDD2]">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1A1817] hover:text-[#8D6D3B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{returnLabel}</span>
          </button>

          <span className="text-[11px] uppercase tracking-[0.14em] text-[#5C5550] font-medium">
            {currentUser ? 'KAYA Member' : 'KAYA Account'}
          </span>
        </div>
      </div>

      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {!currentUser ? (
          <div className="max-w-[460px] mx-auto bg-[#F2EDE6] border border-[#E5DDD2] rounded-2xl p-6 sm:p-8">
            <h1 className="font-editorial text-[32px] leading-tight font-medium text-[#1A1817]">
              {authTab === 'signin' ? 'Member Sign In' : 'Create an Account'}
            </h1>
            <p className="mt-1.5 text-[13px] text-[#5C5550]">
              {authTab === 'signin'
                ? 'Access your saved wishlist pieces and order history.'
                : 'Save your curated pieces and track hallmarked orders.'}
            </p>

            {/* Auth Mode Switch */}
            <div
              role="tablist"
              aria-label="Account authentication mode"
              className="mt-5 grid grid-cols-2 rounded-full bg-[#FAF8F5] border border-[#E5DDD2] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signin'}
                onClick={() => {
                  setAuthTab('signin');
                  setSignInError(null);
                }}
                className={`py-2 rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'text-[#5C5550] hover:text-[#1A1817]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signup'}
                onClick={() => {
                  setAuthTab('signup');
                  setSignUpError(null);
                }}
                className={`py-2 rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'text-[#5C5550] hover:text-[#1A1817]'
                }`}
              >
                Create Account
              </button>
            </div>

            {authTab === 'signin' ? (
              <form
                onSubmit={handleSignInSubmit}
                autoComplete="off"
                className="mt-6 space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="off"
                    value={signInEmail}
                    onChange={(e) => {
                      setSignInEmail(e.target.value);
                      if (signInError) setSignInError(null);
                    }}
                    placeholder="you@domain.com"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showSignInPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signInPassword}
                      onChange={(e) => {
                        setSignInPassword(e.target.value);
                        if (signInError) setSignInError(null);
                      }}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] pl-3.5 pr-10 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword((prev) => !prev)}
                      aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C5550] hover:text-[#1A1817] cursor-pointer"
                    >
                      {showSignInPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {signInError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#FEF2F2] border border-[#DC2626]/30 px-3 py-2 text-[12px] font-medium text-[#991B1B]"
                  >
                    {signInError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-full bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] active:scale-[0.98] text-[13.5px] font-semibold transition-all cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleSignUpSubmit}
                autoComplete="off"
                className="mt-6 space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="off"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (signUpError) setSignUpError(null);
                    }}
                    placeholder="First and last name"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-email"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="off"
                    value={signUpEmail}
                    onChange={(e) => {
                      setSignUpEmail(e.target.value);
                      if (signUpError) setSignUpError(null);
                    }}
                    placeholder="you@domain.com"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (signUpError) setSignUpError(null);
                    }}
                    placeholder="+91 98000 00000"
                    className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#1A1817] tabular-nums placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-[12px] font-medium text-[#1A1817] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showSignUpPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signUpPassword}
                      onChange={(e) => {
                        setSignUpPassword(e.target.value);
                        if (signUpError) setSignUpError(null);
                      }}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-[#D8CFC2] bg-[#FAF8F5] pl-3.5 pr-10 py-2.5 text-[13.5px] text-[#1A1817] placeholder:text-[#8E867E] focus:border-[#B08D57] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword((prev) => !prev)}
                      aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C5550] hover:text-[#1A1817] cursor-pointer"
                    >
                      {showSignUpPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {signUpError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#FEF2F2] border border-[#DC2626]/30 px-3 py-2 text-[12px] font-medium text-[#991B1B]"
                  >
                    {signUpError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-full bg-[#1A1817] text-[#FAF8F5] hover:bg-[#2C2826] active:scale-[0.98] text-[13.5px] font-semibold transition-all cursor-pointer"
                >
                  Create Member Account
                </button>
              </form>
            )}
          </div>
        ) : (
          /* LOGGED-IN MEMBER DASHBOARD */
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD2]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8D6D3B]">
                  KAYA Member Profile
                </p>
                <h1 className="mt-1 font-editorial text-[34px] sm:text-[40px] leading-tight font-medium text-[#1A1817]">
                  Welcome, {currentUser.fullName}
                </h1>
                <p className="text-[13px] text-[#5C5550]">
                  {currentUser.email} · {currentUser.phone}
                </p>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-[#D8CFC2] bg-[#F2EDE6] text-[12.5px] font-medium text-[#1A1817] hover:border-[#B08D57] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Dashboard Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveMemberTab('profile')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-medium cursor-pointer transition-all ${
                  activeMemberTab === 'profile'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'bg-[#F2EDE6] text-[#1A1817] border border-[#E5DDD2]'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Member Profile</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMemberTab('wishlist')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-medium cursor-pointer transition-all tabular-nums ${
                  activeMemberTab === 'wishlist'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'bg-[#F2EDE6] text-[#1A1817] border border-[#E5DDD2]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Wishlist ({savedProducts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMemberTab('orders')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-medium cursor-pointer transition-all tabular-nums ${
                  activeMemberTab === 'orders'
                    ? 'bg-[#1A1817] text-[#FAF8F5]'
                    : 'bg-[#F2EDE6] text-[#1A1817] border border-[#E5DDD2]'
                }`}
              >
                <Package className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Order History ({memberOrders.length})</span>
              </button>
            </div>

            {activeMemberTab === 'profile' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-6 space-y-4">
                  <h2 className="font-editorial text-[24px] font-medium text-[#1A1817]">
                    Contact Details
                  </h2>
                  <dl className="space-y-3 text-[13px]">
                    <div className="flex justify-between gap-4 border-b border-[#E5DDD2] pb-2">
                      <dt className="text-[#5C5550]">Full Name</dt>
                      <dd className="font-medium text-[#1A1817]">{currentUser.fullName}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#E5DDD2] pb-2">
                      <dt className="text-[#5C5550]">Email</dt>
                      <dd className="font-medium text-[#1A1817]">{currentUser.email}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#E5DDD2] pb-2">
                      <dt className="text-[#5C5550]">Phone</dt>
                      <dd className="font-medium text-[#1A1817] tabular-nums">{currentUser.phone}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5C5550]">Member Since</dt>
                      <dd className="font-medium text-[#1A1817]">{currentUser.createdAt}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="font-editorial text-[24px] font-medium text-[#1A1817]">
                      Member Summary
                    </h2>
                    <p className="mt-1.5 text-[13px] text-[#5C5550]">
                      You have {savedProducts.length} saved {savedProducts.length === 1 ? 'piece' : 'pieces'} and {memberOrders.length} recorded {memberOrders.length === 1 ? 'order' : 'orders'}.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveMemberTab('orders')}
                      className="px-4 py-2 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[12.5px] font-medium cursor-pointer"
                    >
                      View Orders
                    </button>
                    <button
                      type="button"
                      onClick={onBack}
                      className="px-4 py-2 rounded-full border border-[#D4C9B8] bg-[#FAF8F5] text-[#1A1817] text-[12.5px] font-medium cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeMemberTab === 'wishlist' && (
              <div>
                {savedProducts.length === 0 ? (
                  <div className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-10 text-center">
                    <p className="font-editorial text-2xl font-medium text-[#1A1817]">
                      No saved pieces yet
                    </p>
                    <p className="mt-1.5 text-[13px] text-[#5C5550]">
                      Tap the heart icon on any ring, necklace, or pair of earrings to curate your personal edit.
                    </p>
                    <button
                      type="button"
                      onClick={onBack}
                      className="mt-5 px-5 py-2.5 rounded-full bg-[#1A1817] text-[#FAF8F5] text-[13px] font-medium cursor-pointer"
                    >
                      Explore Collection
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {savedProducts.map((product) => {
                      const finish = cardFinishes[product.id] ?? '18K Yellow Gold';
                      return (
                        <div
                          key={product.id}
                          className="rounded-xl bg-[#F2EDE6] border border-[#E5DDD2] p-3.5 flex gap-3.5 items-center"
                        >
                          <img
                            src={product.images[finish]}
                            alt={product.name}
                            className="w-20 h-24 rounded-lg object-cover border border-[#E5DDD2] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-editorial text-[20px] font-medium text-[#1A1817] truncate">
                              {product.name}
                            </h3>
                            <p className="text-[11.5px] text-[#5C5550]">{finish}</p>
                            <p className="mt-1 text-[13px] font-semibold text-[#1A1817] tabular-nums">
                              {formatPrice(getProductPrice(product, currency), currency)}
                            </p>
                            <div className="mt-2.5 flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => onOpenProduct(product, finish)}
                                className="text-[12px] font-semibold text-[#1A1817] underline underline-offset-4 cursor-pointer"
                              >
                                View Piece
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleWishlist(product.id)}
                                aria-label={`Remove ${product.name} from wishlist`}
                                className="text-[12px] text-[#7A726B] hover:text-[#1A1817] cursor-pointer inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeMemberTab === 'orders' && (
              <div className="space-y-4">
                {memberOrders.length === 0 ? (
                  <div className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-10 text-center">
                    <p className="font-editorial text-2xl font-medium text-[#1A1817]">
                      No orders placed yet
                    </p>
                    <p className="mt-1.5 text-[13px] text-[#5C5550]">
                      Completed orders placed while signed in or under your member email appear here automatically.
                    </p>
                  </div>
                ) : (
                  memberOrders.map((order) => (
                    <article
                      key={order.orderId}
                      className="rounded-2xl bg-[#F2EDE6] border border-[#E5DDD2] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5DDD2]">
                        <div>
                          <p className="text-[13px] font-semibold text-[#1A1817] tabular-nums">
                            Order {order.orderId}
                          </p>
                          <p className="text-[12px] text-[#5C5550]">
                            Placed {order.placedAtDisplay} · {order.paymentSummary}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block px-2.5 py-1 rounded-full bg-[#EDF3EE] text-[#264633] text-[11px] font-medium">
                            {order.status}
                          </span>
                          <p className="mt-1 text-[14px] font-semibold text-[#1A1817] tabular-nums">
                            {formatPrice(order.total, order.currency)}
                            {order.currency !== currency && (
                              <span className="ml-1.5 text-[11.5px] font-normal text-[#5C5550]">
                                ({formatPrice(
                                  order.currency === 'INR'
                                    ? order.total / 72
                                    : order.total * 72,
                                  currency,
                                )})
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <ul className="space-y-3">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={item.image}
                                alt={`${item.productName} in ${item.finish}`}
                                className="w-12 h-14 rounded-lg object-cover border border-[#E5DDD2] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-[13.5px] text-[#1A1817] truncate">
                                  {item.productName} × {item.quantity}
                                </p>
                                <p className="text-[12px] text-[#5C5550]">
                                  {item.finish}
                                  {item.sizeIndex !== null
                                    ? ` · ${formatRingSizeLabel(item.sizeIndex, order.currency)}`
                                    : item.nonRingDetail
                                      ? ` · ${item.nonRingDetail}`
                                      : ''}
                                </p>
                              </div>
                            </div>
                            <span className="text-[13px] font-semibold text-[#1A1817] tabular-nums">
                              {formatPrice(item.unitPrice * item.quantity, order.currency)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
