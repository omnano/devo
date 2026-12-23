import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { formatPrice } from '../data/products';

export default function ProductCard({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const activeColor = product.colors?.[selectedColorIdx] || {
    name: 'Default',
    hex: '#222',
  };

  const discountPct =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : 0;

  return (
    <article className="product-card">
      <div className="product-media">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onClick={() => onOpenDetail(product, selectedColorIdx)}
          onError={(e) => {
            if (!e.currentTarget.dataset.retried) {
              e.currentTarget.dataset.retried = '1';
              e.currentTarget.src = `${product.image}?retry=1`;
            }
          }}
        />

        {product.stock <= 0 ? (
          <span className="product-badge">Sold Out</span>
        ) : product.badgeTone === 'accent' ? (
          <span className="product-badge accent">{product.badge}</span>
        ) : null}

        <button
          type="button"
          aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
          className={`wishlist-btn ${isWishlisted ? 'saved' : ''}`}
          onClick={() => onToggleWishlist(product.id)}
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {product.stock > 0 && (
          <div className="quick-size-overlay">
            <div className="quick-size-label">
              <span>Quick Add</span>
              <span>{activeColor.name}</span>
            </div>
            <div className="quick-size-btns">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className="quick-size-btn"
                  onClick={() => onQuickAdd(product, size, activeColor.name)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="product-info">
        <div className="product-meta-line">
          {product.category} · {product.colors.length}{' '}
          {product.colors.length === 1 ? 'Color' : 'Colors'}
        </div>

        <h3
          className="product-title"
          onClick={() => onOpenDetail(product, selectedColorIdx)}
        >
          {product.name}
        </h3>

        <div className="product-bottom-row">
          <div>
            <span className="product-price">
              {formatPrice(product.price, currency)}
            </span>
            {product.compareAt && (
              <span className="product-compare">
                {formatPrice(product.compareAt, currency)}
              </span>
            )}
            {discountPct > 0 && (
              <span className="product-discount-tag">{discountPct}% off</span>
            )}
          </div>

          <div className="color-swatches" title={activeColor.name}>
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                aria-label={`Color ${c.name}`}
                className={`swatch ${idx === selectedColorIdx ? 'active' : ''}`}
                style={{ backgroundColor: c.hex }}
                onClick={() => setSelectedColorIdx(idx)}
              />
            ))}
          </div>
        </div>

        {product.stock > 0 && (
          <button
            type="button"
            className="mobile-quick-buy-btn"
            onClick={() => onOpenDetail(product, selectedColorIdx)}
          >
            Select Size · Buy
          </button>
        )}
      </div>
    </article>
  );
}
