import React, { useState } from 'react';
import { Heart, ShoppingBag, Menu, X, ChevronRight } from 'lucide-react';
import { CURRENCIES } from '../data/products';

export default function Navbar({
  cartCount,
  wishlistCount,
  showWishlistOnly,
  onToggleWishlistOnly,
  onOpenCart,
  onOpenSeller,
  onOpenTracker,
  currency,
  onChangeCurrency,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNav = (action) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="nav-left-slot">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <nav className="nav-links" aria-label="Primary Navigation">
              <a href="#catalog" className="nav-link active">
                New Drops
              </a>
              <a href="#lookbook" className="nav-link">
                Lookbook
              </a>
              <a href="#payments" className="nav-link">
                Payments
              </a>
              <button type="button" className="nav-link" onClick={onOpenTracker}>
                Track Order
              </button>
            </nav>
          </div>

          <a href="#top" className="brand-logo">
            <img src="./images/devo-logo.png" alt="DEVO Crest" className="brand-crest" />
            <span>DEVO</span>
          </a>

          <div className="nav-actions">
            <select
              aria-label="Select Currency"
              className="nav-currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value)}
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code}>
                  {code} ({CURRENCIES[code].symbol.trim()})
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`nav-text-btn ${showWishlistOnly ? 'active' : ''}`}
              onClick={onToggleWishlistOnly}
              aria-label="Saved items"
              title="Saved items"
            >
              <Heart size={16} fill={showWishlistOnly ? 'currentColor' : 'none'} />
              {wishlistCount > 0 && <span className="nav-mini-count">{wishlistCount}</span>}
            </button>

            <button
              type="button"
              className="nav-text-btn seller-link hide-sm"
              onClick={onOpenSeller}
            >
              Seller
            </button>

            <button type="button" className="nav-bag-btn" onClick={onOpenCart}>
              <ShoppingBag size={14} />
              <span className="hide-xs">Bag</span>
              <span>({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Menu Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <aside
            className="mobile-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="mobile-drawer-header">
              <div className="brand-logo" style={{ fontSize: 18 }}>
                <img src="./images/devo-logo.png" alt="DEVO Crest" className="brand-crest" style={{ height: 24 }} />
                <span>DEVO</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                style={{ padding: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-drawer-links">
              <a
                href="#catalog"
                className="mobile-drawer-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>New Drops &amp; Collection</span>
                <ChevronRight size={16} />
              </a>
              <a
                href="#lookbook"
                className="mobile-drawer-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Lookbook 04</span>
                <ChevronRight size={16} />
              </a>
              <a
                href="#payments"
                className="mobile-drawer-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>UPI, EMI &amp; COD Info</span>
                <ChevronRight size={16} />
              </a>
              <button
                type="button"
                className="mobile-drawer-item"
                onClick={() => handleMobileNav(onOpenTracker)}
              >
                <span>Track Your Order</span>
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="mobile-drawer-item"
                onClick={() => handleMobileNav(onToggleWishlistOnly)}
              >
                <span>Saved Wishlist ({wishlistCount})</span>
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="mobile-drawer-item"
                style={{ color: 'var(--accent-gold)' }}
                onClick={() => handleMobileNav(onOpenSeller)}
              >
                <span>Seller Studio (Manage Store)</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div style={{ marginTop: 'auto', padding: '20px 22px', borderTop: '1px solid var(--border-dark)' }}>
              <label style={{ display: 'block', fontSize: 11, color: '#a3a3a8', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                REGION &amp; CURRENCY
              </label>
              <select
                aria-label="Mobile Select Currency"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: '#1c1c20',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.16)',
                  fontSize: 14,
                }}
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
