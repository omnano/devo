import React, { useState, useEffect, useMemo } from 'react';
import { Search, Check, ShoppingBag, ArrowRight } from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  CATEGORIES,
  formatPrice,
} from './data/products';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import LookbookSection from './components/LookbookSection';
import PaymentAndReviewsSection from './components/PaymentAndReviewsSection';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import SellerStudioModal from './components/SellerStudioModal';
import OrderTrackerModal from './components/OrderTrackerModal';
import { DEFAULT_GATEWAY_CONFIG } from './utils/paymentGateway';

const STORAGE_KEYS = {
  products: 'devo_lux_products_v2',
  cart: 'devo_lux_cart_v2',
  wishlist: 'devo_lux_wishlist_v2',
  orders: 'devo_lux_orders_v2',
  currency: 'devo_lux_currency_v2',
  gateways: 'devo_lux_gateways_v2',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState(() =>
    readStorage(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [currency, setCurrency] = useState(() =>
    readStorage(STORAGE_KEYS.currency, 'INR')
  );
  const [gatewayConfig, setGatewayConfig] = useState(() =>
    readStorage(STORAGE_KEYS.gateways, DEFAULT_GATEWAY_CONFIG)
  );

  // Filters & UI states
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  // Overlays
  const [detailState, setDetailState] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutTotals, setCheckoutTotals] = useState(null);
  const [preferredPayTab, setPreferredPayTab] = useState(null);
  const [isSellerOpen, setIsSellerOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackerOrderId, setTrackerOrderId] = useState('');
  const [toast, setToast] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
  }, [currency]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.gateways, JSON.stringify(gatewayConfig));
  }, [gatewayConfig]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const openProductDetail = (product, colorIdx = 0) => {
    setDetailState({ product, colorIdx });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (showWishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, showWishlistOnly, wishlist, searchQuery, sortBy]);

  const handleAddToCart = (product, size, colorName) => {
    const color = colorName || product.colors?.[0]?.name || 'Standard';
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === product.id && i.size === size && i.color === color
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          color,
          qty: 1,
        },
      ];
    });
    showToast(`Added ${product.name} (${size}) to Bag`);
  };

  const handleAddBundle = (bundleProducts) => {
    bundleProducts.forEach((p) => {
      const defaultSize = p.sizes.includes('M') ? 'M' : p.sizes[0];
      handleAddToCart(p, defaultSize, p.colors?.[0]?.name);
    });
    setIsCartOpen(true);
    showToast('Complete look added to bag');
  };

  const handleBuyNow = (product, size, colorName) => {
    const color = colorName || product.colors?.[0]?.name || 'Standard';
    const nextCart = [
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size,
        color,
        qty: 1,
      },
    ];
    setCart(nextCart);
    const shipping = product.price >= gatewayConfig.codFreeThreshold ? 0 : 199;
    setPreferredPayTab(null);
    setCheckoutTotals({
      subtotal: product.price,
      discount: 0,
      shipping,
      total: product.price + shipping,
    });
  };

  const handleSelectPaymentTile = (methodId) => {
    setPreferredPayTab(methodId);
    if (cart.length > 0) {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = subtotal >= gatewayConfig.codFreeThreshold ? 0 : 199;
      setCheckoutTotals({ subtotal, discount: 0, shipping, total: subtotal + shipping });
    } else {
      showToast(`Selected ${methodId.toUpperCase()} — pick any garment to checkout!`);
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUpdateQty = (target, delta) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === target.id && i.size === target.size && i.color === target.color
            ? { ...i, qty: i.qty + delta }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveCartItem = (target) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(i.id === target.id && i.size === target.size && i.color === target.color)
      )
    );
  };

  const handleToggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCompleteOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = newOrder.items
          .filter((i) => i.id === p.id)
          .reduce((s, i) => s + i.qty, 0);
        return bought > 0 ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
      })
    );
    setCart([]);
    setPromoCode('');
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Published "${newProduct.name}" to DEVO`);
  };

  const handleUpdateProduct = (id, patch) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Garment removed from DEVO catalog');
  };

  const handleUpdateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast(`Order ${orderId} marked ${status}`);
  };

  const handleResetDemo = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
    setWishlist([]);
    showToast('DEVO store restored to default catalog');
  };

  const handleShopCategory = (cat) => {
    setCategory(cat);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const anyOverlayOpen =
    Boolean(detailState) || isCartOpen || Boolean(checkoutTotals) || isSellerOpen || isTrackerOpen;

  return (
    <div>
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        showWishlistOnly={showWishlistOnly}
        onToggleWishlistOnly={() => {
          setShowWishlistOnly((v) => !v);
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSeller={() => setIsSellerOpen(true)}
        onOpenTracker={() => setIsTrackerOpen(true)}
        currency={currency}
        onChangeCurrency={setCurrency}
      />

      <main>
        <Hero />

        {/* Collection Catalog */}
        <section id="catalog" className="catalog-section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-kicker">DROP 04 · NEW SEASON</div>
                <h2 className="section-title">
                  THE COLLECTION
                </h2>
              </div>

              <div className="filter-controls">
                <div className="search-wrap">
                  <Search size={14} />
                  <input
                    type="search"
                    className="search-input"
                    placeholder="Search collection..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  aria-label="Sort products"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Clean Category Line */}
            <div className="category-line-bar">
              <div className="category-tabs">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`cat-tab ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {showWishlistOnly && (
                <button
                  type="button"
                  onClick={() => setShowWishlistOnly(false)}
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--accent-hover)',
                    textDecoration: 'underline',
                  }}
                >
                  Saved Only (Clear)
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div
                style={{
                  padding: '64px 20px',
                  textAlign: 'center',
                  borderRadius: 14,
                  background: '#ece7dc',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>
                  No garments match your search.
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setSearchQuery('');
                    setShowWishlistOnly(false);
                  }}
                  style={{
                    marginTop: 18,
                    padding: '11px 24px',
                    borderRadius: 999,
                    background: '#141311',
                    color: '#f6f3ec',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  Show All Pieces
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onQuickAdd={handleAddToCart}
                    onOpenDetail={openProductDetail}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Lookbook */}
        <LookbookSection
          products={products}
          currency={currency}
          onOpenDetail={openProductDetail}
          onAddBundle={handleAddBundle}
        />

        {/* Payments & Client Notes */}
        <PaymentAndReviewsSection
          onOpenCart={() => setIsCartOpen(true)}
          onOpenTracker={() => {
            setTrackerOrderId('');
            setIsTrackerOpen(true);
          }}
          onSelectPaymentMethod={handleSelectPaymentTile}
        />
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: 14, paddingLeft: 0, justifyContent: 'flex-start' }}>
              <img src="./images/devo-logo.png" alt="DEVO Crest" className="brand-crest" />
              <span>DEVO</span>
            </div>
            <p style={{ fontSize: 14, maxWidth: 320, lineHeight: 1.65 }}>
              Contemporary Indian &amp; global apparel house. Seamless checkout
              via UPI, RuPay, No-Cost EMI, Cash on Delivery, Apple Pay, and
              international cards.
            </p>
          </div>

          <div>
            <h4>Collection</h4>
            <div className="footer-links">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleShopCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4>Client Services</h4>
            <div className="footer-links">
              <button type="button" onClick={() => setIsTrackerOpen(true)}>
                Track Order &amp; Returns
              </button>
              <button type="button" onClick={() => setIsSellerOpen(true)}>
                Seller Studio
              </button>
              <button type="button" onClick={() => setIsCartOpen(true)}>
                Shopping Bag ({cartCount})
              </button>
              <a href="#lookbook">Lookbook 04</a>
            </div>
          </div>

          <div>
            <h4>Private Client List</h4>
            <p style={{ fontSize: 13 }}>
              Receive early drop invitations and code{' '}
              <strong style={{ color: '#f5f1e8' }}>DEVO15</strong>.
            </p>
            <form
              className="newsletter-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newsletterEmail.trim()) return;
                setNewsletterEmail('');
                showToast('Welcome to DEVO. Use code DEVO15 at checkout.');
              }}
            >
              <input
                type="email"
                required
                placeholder="Email address"
                className="newsletter-input"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <button
                type="submit"
                style={{
                  padding: '0 20px',
                  borderRadius: 999,
                  background: 'var(--accent-light)',
                  color: '#0a0a0b',
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div
          style={{
            maxWidth: 1440,
            margin: '28px auto 0',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 11,
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span>© 2026 DEVO ATELIER. ALL RIGHTS RESERVED.</span>
          <span>NEW DELHI · MUMBAI · LONDON · TOKYO</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {detailState && (
        <ProductModal
          product={detailState.product}
          initialColorIdx={detailState.colorIdx}
          currency={currency}
          isWishlisted={wishlist.includes(detailState.product.id)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onClose={() => setDetailState(null)}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        currency={currency}
        promoCode={promoCode}
        onApplyPromo={setPromoCode}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={(totals) => {
          setIsCartOpen(false);
          setCheckoutTotals(totals);
        }}
      />

      <CheckoutModal
        isOpen={Boolean(checkoutTotals)}
        onClose={() => setCheckoutTotals(null)}
        items={cart}
        totals={checkoutTotals || { total: 0 }}
        currency={currency}
        gatewayConfig={gatewayConfig}
        initialPayTab={preferredPayTab}
        onCompleteOrder={handleCompleteOrder}
        onTrackOrder={(orderId) => {
          setTrackerOrderId(orderId);
          setIsTrackerOpen(true);
        }}
      />

      <SellerStudioModal
        isOpen={isSellerOpen}
        onClose={() => setIsSellerOpen(false)}
        products={products}
        orders={orders}
        currency={currency}
        gatewayConfig={gatewayConfig}
        onUpdateGatewayConfig={(cfg) => {
          setGatewayConfig(cfg);
          showToast('Payment gateway settings updated');
        }}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onResetDemo={handleResetDemo}
      />

      <OrderTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        orders={orders}
        initialOrderId={trackerOrderId}
        currency={currency}
      />

      {/* Mobile Sticky Bottom Checkout Bar */}
      {cartCount > 0 && !anyOverlayOpen && (
        <div className="mobile-sticky-bag">
          <div>
            <div style={{ fontSize: 11, color: '#a3a3a8', fontFamily: 'var(--font-mono)' }}>
              {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'} IN BAG
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              {formatPrice(cartSubtotal, currency)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              style={{
                padding: '10px 14px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.24)',
                fontSize: 12,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <ShoppingBag size={14} /> Bag
            </button>
            <button
              type="button"
              onClick={() => {
                const shipping = cartSubtotal >= gatewayConfig.codFreeThreshold ? 0 : 199;
                setPreferredPayTab(null);
                setCheckoutTotals({
                  subtotal: cartSubtotal,
                  discount: 0,
                  shipping,
                  total: cartSubtotal + shipping,
                });
              }}
              style={{
                padding: '10px 16px',
                borderRadius: 999,
                background: '#ffffff',
                color: '#111111',
                fontSize: 12,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Checkout <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <Check size={16} color="#90b89e" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
