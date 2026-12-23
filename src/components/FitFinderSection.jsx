import React, { useState, useMemo } from 'react';
import { Sparkles, Plus, ArrowRight } from 'lucide-react';
import { formatPrice } from '../data/products';

const VIBES = [
  'Street Everyday',
  'Evening Minimal',
  'Monsoon & Layering',
  'Travel Utility',
];

const SILHOUETTES = ['All Silhouettes', 'Boxy Oversized', 'Tailored Relaxed'];

export default function FitFinderSection({
  products,
  currency,
  onOpenDetail,
  onAddBundle,
}) {
  const [selectedVibe, setSelectedVibe] = useState('Street Everyday');
  const [selectedSilhouette, setSelectedSilhouette] = useState('All Silhouettes');

  const curated = useMemo(() => {
    let matches = products.filter((p) => p.vibe?.includes(selectedVibe));
    if (selectedSilhouette !== 'All Silhouettes') {
      const silMatches = matches.filter((p) => p.silhouette === selectedSilhouette);
      if (silMatches.length > 0) matches = silMatches;
    }
    if (matches.length < 3) {
      const extras = products.filter((p) => !matches.some((m) => m.id === p.id));
      matches = [...matches, ...extras];
    }
    return matches.slice(0, 3);
  }, [products, selectedVibe, selectedSilhouette]);

  const totalINR = curated.reduce((s, p) => s + p.price, 0);

  return (
    <section id="fit-finder" className="fit-finder-section">
      <div className="container fit-finder-grid">
        <div>
          <div className="section-kicker">
            <Sparkles size={12} style={{ display: 'inline', marginRight: 6 }} />
            PERSONAL STYLIST • DEVO ATELIER
          </div>
          <h2 className="section-title" style={{ color: '#fff' }}>
            BUILD YOUR <em>SIGNATURE</em> ROTATION
          </h2>
          <p
            style={{
              marginTop: 14,
              color: 'var(--text-muted-light)',
              fontSize: 15,
              lineHeight: 1.65,
            }}
          >
            Select your daily vibe and preferred drape. DEVO instantly pairs
            three complementary pieces from our latest drop—built for Indian
            climate comfort and global street silhouettes.
          </p>

          <div style={{ marginTop: 26 }}>
            <div className="stat-label" style={{ marginBottom: 10 }}>
              1. CHOOSE OCCASION / CLIMATE
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {VIBES.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`vibe-pill ${selectedVibe === v ? 'active' : ''}`}
                  onClick={() => setSelectedVibe(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="stat-label" style={{ marginBottom: 10 }}>
              2. PREFERRED SILHOUETTE
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {SILHOUETTES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`vibe-pill ${selectedSilhouette === s ? 'active' : ''}`}
                  onClick={() => setSelectedSilhouette(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onAddBundle(curated)}
            >
              <Plus size={16} />
              Add Curated 3-Piece Fit ({formatPrice(totalINR, currency)})
            </button>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#d6bc8e' }}>
              Pay {formatPrice(Math.round(totalINR * 0.95), currency)} with UPI
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
          }}
        >
          {curated.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenDetail(item, 0)}
              style={{
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-dark)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ aspectRatio: '3 / 4', background: '#eceae4' }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: 14 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    color: 'var(--accent)',
                    textTransform: 'uppercase',
                  }}
                >
                  {item.silhouette || item.category}
                </div>
                <div style={{ fontFamily: 'var(--font-serif)',
                    fontSize: 17,
                    fontWeight: 600,
                    marginTop: 4,
                    color: '#f5f1e8', }}>
                  {item.name}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 8,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    color: '#e6d7c3',
                  }}
                >
                  <span>{formatPrice(item.price, currency)}</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
