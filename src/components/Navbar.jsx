import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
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
  return (
    <header className="navbar">
      <div className="navbar-inner">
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
            <Heart size={15} fill={showWishlistOnly ? 'currentColor' : 'none'} />
            {wishlistCount > 0 && <span className="nav-mini-count">{wishlistCount}</span>}
          </button>

          <button
            type="button"
            className="nav-text-btn seller-link"
            onClick={onOpenSeller}
          >
            Seller
          </button>

          <button type="button" className="nav-bag-btn" onClick={onOpenCart}>
            <ShoppingBag size={14} />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
