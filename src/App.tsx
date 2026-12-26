import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AccountView } from './components/AccountView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutPage } from './components/CheckoutPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { ProductDetailView } from './components/ProductDetailView';
import { TheCraftSection } from './components/TheCraftSection';
import { WishlistView } from './components/WishlistView';
import { PRODUCTS } from './data/catalog';
import type {
  AppView,
  CartItem,
  CategoryFilter,
  Currency,
  MetalFinish,
  OrderRecord,
  Product,
  RegisteredUser,
} from './types/store';
import {
  loadCart,
  loadOrders,
  loadSessionEmail,
  loadUsers,
  loadWishlist,
  saveCart,
  saveOrders,
  saveSessionEmail,
  saveUsers,
  saveWishlist,
} from './utils/storage';

export function App() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [activeView, setActiveView] = useState<AppView>('home');
  const [returnToCheckoutAfterAuth, setReturnToCheckoutAfterAuth] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [cardFinishes, setCardFinishes] = useState<Record<string, MetalFinish>>({});

  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadCart());
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [users, setUsers] = useState<RegisteredUser[]>(() => loadUsers());
  const [sessionEmail, setSessionEmail] = useState<string | null>(() => loadSessionEmail());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadWishlist());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const autoOpenTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  // Sync view and selected product with browser hash for native Back/Forward navigation
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/product/')) {
        const slug = hash.replace('#/product/', '').trim();
        const found = PRODUCTS.find((p) => p.id === slug);
        if (found) {
          setSelectedProductId(found.id);
          setActiveView('product');
          return;
        }
      }
      if (hash === '#/checkout') {
        setActiveView('checkout');
      } else if (hash === '#/account') {
        setActiveView('account');
      } else if (hash === '#/wishlist') {
        setActiveView('wishlist');
      } else if (hash === '#/confirmation' && latestOrder) {
        setActiveView('confirmation');
      } else if (hash === '' || hash === '#/' || hash === '#top') {
        setActiveView('home');
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [latestOrder]);

  useEffect(() => {
    const targetHash =
      activeView === 'product'
        ? `#/product/${selectedProductId}`
        : activeView === 'home'
          ? '#/'
          : `#/${activeView}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeView, selectedProductId]);

  useEffect(() => {
    saveCart(cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveSessionEmail(sessionEmail);
  }, [sessionEmail]);

  useEffect(() => {
    saveWishlist(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    return () => {
      if (autoOpenTimerRef.current !== null) {
        window.clearTimeout(autoOpenTimerRef.current);
      }
    };
  }, []);

  const currentUser =
    sessionEmail !== null
      ? (users.find((u) => u.email.toLowerCase() === sessionEmail.toLowerCase()) ?? null)
      : null;

  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCardFinishChange = (productId: string, finish: MetalFinish) => {
    setCardFinishes((prev) => ({ ...prev, [productId]: finish }));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleOpenProduct = (product: Product, finish: MetalFinish) => {
    setSelectedProductId(product.id);
    setCardFinishes((prev) => ({ ...prev, [product.id]: finish }));
    setReturnToCheckoutAfterAuth(false);
    setActiveView('product');
  };

  const handleAddToBag = ({
    product,
    finish,
    sizeIndex,
  }: {
    product: Product;
    finish: MetalFinish;
    sizeIndex: number | null;
  }): boolean => {
    const cartKey = `${product.id}__${finish}__${sizeIndex ?? 'one'}`;
    const maxStock =
      product.hasRingSizes && sizeIndex !== null
        ? (product.inventoryBySize?.[sizeIndex]?.count ?? 5)
        : (product.nonRingStock?.count ?? 5);

    const existing = cartItems.find((item) => item.cartKey === cartKey);
    if (existing && existing.quantity >= maxStock) {
      return false;
    }

    setCartItems((prev) => {
      const found = prev.find((item) => item.cartKey === cartKey);
      if (found) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: Math.min(maxStock, item.quantity + 1) }
            : item,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          finish,
          sizeIndex,
          quantity: 1,
        },
      ];
    });

    if (autoOpenTimerRef.current !== null) {
      window.clearTimeout(autoOpenTimerRef.current);
    }
    autoOpenTimerRef.current = window.setTimeout(() => {
      setIsCartOpen(true);
    }, 380);

    return true;
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.cartKey !== cartKey) return item;
          const product = PRODUCTS.find((p) => p.id === item.productId);
          const maxStock =
            product?.hasRingSizes && item.sizeIndex !== null
              ? (product.inventoryBySize?.[item.sizeIndex]?.count ?? 5)
              : (product?.nonRingStock?.count ?? 5);
          const nextQty = Math.min(maxStock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setReturnToCheckoutAfterAuth(false);
    setActiveView('checkout');
  };

  const handleOrderComplete = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setLatestOrder(order);
    setCartItems([]);
    setActiveView('confirmation');
  };

  const handleSignIn = (user: RegisteredUser) => {
    setSessionEmail(user.email);
    if (returnToCheckoutAfterAuth) {
      setReturnToCheckoutAfterAuth(false);
      setActiveView('checkout');
    }
  };

  const handleSignUp = (user: RegisteredUser) => {
    setUsers((prev) => [...prev, user]);
    setSessionEmail(user.email);
    if (returnToCheckoutAfterAuth) {
      setReturnToCheckoutAfterAuth(false);
      setActiveView('checkout');
    }
  };

  const handleSignOut = () => {
    setSessionEmail(null);
  };

  const scrollToElement = (id: string) => {
    if (activeView !== 'home') {
      setActiveView('home');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth' });
    }
  };

  const handleFooterCategorySelect = (category: CategoryFilter) => {
    setActiveCategory(category);
    scrollToElement('catalog');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF8F5] text-[#1A1817]">
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        currentUser={currentUser}
        onNavigateHome={() => {
          setReturnToCheckoutAfterAuth(false);
          setActiveView('home');
          window.scrollTo?.({ top: 0, behavior: 'smooth' });
        }}
        onOpenWishlist={() => {
          setReturnToCheckoutAfterAuth(false);
          setActiveView('wishlist');
        }}
        onOpenAccount={() => {
          setReturnToCheckoutAfterAuth(false);
          setActiveView('account');
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <motion.div
          key={`${activeView}-${activeView === 'product' ? selectedProductId : ''}`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeView === 'home' && (
            <>
              <HeroSection
                onExploreCollection={() => scrollToElement('catalog')}
                onExploreCraft={() => scrollToElement('the-craft')}
              />
              <CatalogSection
                products={PRODUCTS}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                currency={currency}
                cardFinishes={cardFinishes}
                wishlistIds={wishlistIds}
                onCardFinishChange={handleCardFinishChange}
                onToggleWishlist={handleToggleWishlist}
                onOpenProduct={handleOpenProduct}
              />
              <TheCraftSection />
            </>
          )}

          {activeView === 'product' && (
            <ProductDetailView
              product={selectedProduct}
              currency={currency}
              initialFinish={cardFinishes[selectedProduct.id] ?? '18K Yellow Gold'}
              isWishlisted={wishlistIds.includes(selectedProduct.id)}
              onBack={() => setActiveView('home')}
              onFinishChange={handleCardFinishChange}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
            />
          )}

          {activeView === 'checkout' && (
            <CheckoutPage
              items={cartItems}
              products={PRODUCTS}
              currency={currency}
              currentUser={currentUser}
              nextOrderNumber={8492 + orders.length}
              onBackToCollection={() => setActiveView('home')}
              onOpenSignIn={() => {
                setReturnToCheckoutAfterAuth(true);
                setActiveView('account');
              }}
              onOrderComplete={handleOrderComplete}
            />
          )}

          {activeView === 'confirmation' && latestOrder && (
            <OrderConfirmationView
              order={latestOrder}
              currentUser={currentUser}
              onContinueShopping={() => setActiveView('home')}
              onViewOrderHistory={() => {
                setReturnToCheckoutAfterAuth(false);
                setActiveView('account');
              }}
            />
          )}

          {activeView === 'account' && (
            <AccountView
              currentUser={currentUser}
              users={users}
              products={PRODUCTS}
              wishlistIds={wishlistIds}
              cardFinishes={cardFinishes}
              orders={orders}
              currency={currency}
              returnLabel={returnToCheckoutAfterAuth ? 'Back to Checkout' : 'Back to Collection'}
              onBack={() => {
                if (returnToCheckoutAfterAuth) {
                  setReturnToCheckoutAfterAuth(false);
                  setActiveView('checkout');
                } else {
                  setActiveView('home');
                }
              }}
              onSignIn={handleSignIn}
              onSignUp={handleSignUp}
              onSignOut={handleSignOut}
              onToggleWishlist={handleToggleWishlist}
              onOpenProduct={handleOpenProduct}
            />
          )}

          {activeView === 'wishlist' && (
            <WishlistView
              products={PRODUCTS}
              wishlistIds={wishlistIds}
              cardFinishes={cardFinishes}
              currency={currency}
              currentUser={currentUser}
              onBack={() => setActiveView('home')}
              onOpenAccount={() => setActiveView('account')}
              onToggleWishlist={handleToggleWishlist}
              onOpenProduct={handleOpenProduct}
            />
          )}
        </motion.div>
      </main>

      <Footer
        onSelectCategory={handleFooterCategorySelect}
        onNavigateCraft={() => scrollToElement('the-craft')}
        onOpenAccount={() => setActiveView('account')}
        onOpenWishlist={() => setActiveView('wishlist')}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        products={PRODUCTS}
        currency={currency}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />
    </div>
  );
}

export default App;
