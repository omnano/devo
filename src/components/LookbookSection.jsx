import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { LOOKBOOK_HOTSPOTS, formatPrice } from '../data/products';

export default function LookbookSection({
  products,
  currency,
  onOpenDetail,
  onAddBundle,
}) {
  const [activeId, setActiveId] = useState(LOOKBOOK_HOTSPOTS[0].id);

  const lookPieces = LOOKBOOK_HOTSPOTS.map((spot) => ({
    ...spot,
    product: products.find((p) => p.id === spot.id),
  })).filter((item) => Boolean(item.product));

  const bundleTotal = lookPieces.reduce(
    (sum, item) => sum + item.product.price,
    0
  );
  const bundleDiscounted = Math.round(bundleTotal * 0.9);

  return (
    <section id="lookbook" className="lookbook-section">
      <div className="container lookbook-grid">
        <div className="lookbook-visual">
          <img
            src="./images/lookbook.jpg"
            alt="DEVO Drop 04 Full Look Editorial"
          />

          {lookPieces.map((spot) => (
            <button
              key={spot.id}
              type="button"
              className={`hotspot ${activeId === spot.id ? 'active' : ''}`}
              style={{ left: spot.x, top: spot.y }}
              onClick={() => setActiveId(spot.id)}
              title={`${spot.num} — ${spot.product.name}`}
            >
              {spot.num}
            </button>
          ))}
        </div>

        <div>
          <div className="section-kicker" style={{ color: 'var(--accent-gold)' }}>
            <Sparkles size={12} style={{ display: 'inline', marginRight: 6 }} />
            SHOP THE FULL DEVO SILHOUETTE
          </div>
          <h2 className="section-title" style={{ color: '#fff' }}>
            LOOK 04: GALLERY MONOCHROME
          </h2>
          <p
            style={{
              marginTop: 14,
              color: 'var(--text-muted-light)',
              fontSize: 15,
              maxWidth: 500,
            }}
          >
            Tap any numbered hotspot on the editorial frame or inspect individual
            garments below. Add the complete four-piece DEVO ensemble for an
            instant 10% bundle privilege.
          </p>

          <div className="lookbook-list">
            {lookPieces.map(({ id, num, label, product }) => (
              <div
                key={id}
                className={`look-piece-card ${activeId === id ? 'active' : ''}`}
                onMouseEnter={() => setActiveId(id)}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="look-piece-thumb"
                  onError={(e) => {
                    if (!e.currentTarget.dataset.retried) {
                      e.currentTarget.dataset.retried = '1';
                      e.currentTarget.src = `${product.image}?retry=1`;
                    }
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: 'var(--accent-gold)',
                    }}
                  >
                    {num} — {label}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>
                    {product.name}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 13,
                      color: 'var(--text-muted-light)',
                      marginTop: 2,
                    }}
                  >
                    {formatPrice(product.price, currency)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDetail(product, 0)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.1)',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 24,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <button
              type="button"
              className="btn-primary"
              onClick={() => onAddBundle(lookPieces.map((l) => l.product))}
            >
              <Plus size={16} />
              Add Complete Look ({formatPrice(bundleDiscounted, currency)})
            </button>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--text-muted-light)',
              }}
            >
              Save 10% vs {formatPrice(bundleTotal, currency)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
