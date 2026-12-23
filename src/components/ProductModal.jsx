import React, { useState } from 'react';
import {
  X,
  Ruler,
  Heart,
  ShoppingBag,
  ShieldCheck,
  MapPin,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { formatPrice } from '../data/products';

const SIZE_CHART = [
  { size: 'XS', chest: '42.5" / 108 cm', shoulder: '18.5" / 47 cm', length: '26.0" / 66 cm' },
  { size: 'S', chest: '44.8" / 114 cm', shoulder: '19.3" / 49 cm', length: '26.8" / 68 cm' },
  { size: 'M', chest: '47.2" / 120 cm', shoulder: '20.1" / 51 cm', length: '27.5" / 70 cm' },
  { size: 'L', chest: '49.6" / 126 cm', shoulder: '20.9" / 53 cm', length: '28.7" / 73 cm' },
  { size: 'XL', chest: '52.0" / 132 cm', shoulder: '21.7" / 55 cm', length: '29.5" / 75 cm' },
];

export default function ProductModal({
  product,
  initialColorIdx = 0,
  currency,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onClose,
}) {
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [colorIdx, setColorIdx] = useState(initialColorIdx);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState(null);

  const activeColor = product.colors[colorIdx] || {
    name: 'Standard',
    hex: '#222',
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (/^\d{6}$/.test(cleaned)) {
      const isMetro = /^(11|40|56|60|50|70)/.test(cleaned);
      setPinStatus({
        ok: true,
        text: isMetro
          ? `Pin ${cleaned}: Express 24–48h Delivery • Free COD & Reverse Pickup available`
          : `Pin ${cleaned}: 3–4 Day Air Delivery • Cash on Delivery eligible`,
      });
    } else if (cleaned.length >= 3) {
      setPinStatus({
        ok: true,
        text: `International / Postal "${cleaned}": DHL Express 3–6 business days worldwide`,
      });
    } else {
      setPinStatus({
        ok: false,
        text: 'Enter a 6-digit Indian PIN code (e.g. 400001) or global zip code',
      });
    }
  };

  const handleAdd = () => {
    onAddToCart(product, selectedSize, activeColor.name);
    onClose();
  };

  const emiAmount = Math.round(product.price / 3);
  const upiDiscounted = Math.round(product.price * 0.95);

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 10,
            width: 38,
            height: 38,
            borderRadius: '999px',
            background: '#fff',
            border: '1px solid rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={18} />
        </button>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          }}
        >
          <div style={{ background: '#eceae4', minHeight: 420 }}>
            <img
              src={product.image}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                maxHeight: 650,
                objectFit: 'cover',
              }}
            />
          </div>

          <div style={{ padding: '28px 30px 32px', display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--accent)',
                  marginBottom: 6,
                }}
              >
                {product.sku} • {product.category}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 28,
                  lineHeight: 1.1,
                  fontWeight: 600,
                }}
              >
                {product.name}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  {formatPrice(product.price, currency)}
                </span>
                {product.compareAt && (
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 15,
                      color: '#7a7770',
                      textDecoration: 'line-through',
                    }}
                  >
                    {formatPrice(product.compareAt, currency)}
                  </span>
                )}
                <span
                  style={{
                    marginLeft: 'auto',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: product.stock > 5 ? '#e4ebe2' : '#f8e3dc',
                    color: product.stock > 5 ? '#26532b' : '#9c3217',
                  }}
                >
                  {product.stock > 0
                    ? `${product.stock} left in stock`
                    : 'Out of stock'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#5f5d58', marginTop: 3 }}>
                Inclusive of all taxes (GST included for India)
              </div>
            </div>

            {/* India-first Payment Incentive Box */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: '#e5ece8',
                border: '1px solid #c3d5cb',
                fontSize: 12,
                color: '#1f3b2e',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                <Zap size={14} color="#1f3b2e" />
                Pay via UPI for {formatPrice(upiDiscounted, currency)} (Instant 5% Off)
              </div>
              <div style={{ fontSize: 11 }}>
                Or 3 interest-free payments of{' '}
                <strong>{formatPrice(emiAmount, currency)}/mo</strong> via Simpl / LazyPay / RuPay EMI • COD Available
              </div>
            </div>

            <p style={{ fontSize: 14, color: '#45433f', lineHeight: 1.6 }}>
              {product.description}
            </p>

            {/* Colorway Picker */}
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginBottom: 8,
                }}
              >
                Colorway: <strong>{activeColor.name}</strong>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: idx === colorIdx ? '#111' : '#fff',
                      color: idx === colorIdx ? '#fff' : '#111',
                      border: '1px solid rgba(0,0,0,0.14)',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '999px',
                        background: c.hex,
                        border: '1px solid rgba(255,255,255,0.4)',
                      }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Picker */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                  }}
                >
                  Select Size: <strong>{selectedSize}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((v) => !v)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--accent)',
                    textDecoration: 'underline',
                  }}
                >
                  <Ruler size={14} />
                  {showSizeGuide ? 'Hide Size Guide' : 'Size Chart (in / cm)'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    style={{
                      minWidth: 50,
                      padding: '10px 14px',
                      borderRadius: 10,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 13,
                      fontWeight: 600,
                      background: selectedSize === size ? '#111' : '#fff',
                      color: selectedSize === size ? '#fff' : '#111',
                      border: '1px solid rgba(0,0,0,0.16)',
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {showSizeGuide && (
                <div
                  style={{
                    marginTop: 12,
                    padding: 12,
                    borderRadius: 12,
                    background: '#eae7e0',
                    fontSize: 11,
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.12)', textAlign: 'left' }}>
                        <th style={{ padding: '4px 6px' }}>Size</th>
                        <th style={{ padding: '4px 6px' }}>Chest</th>
                        <th style={{ padding: '4px 6px' }}>Shoulder</th>
                        <th style={{ padding: '4px 6px' }}>Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td style={{ padding: '4px 6px', fontWeight: 700 }}>{row.size}</td>
                          <td style={{ padding: '4px 6px' }}>{row.chest}</td>
                          <td style={{ padding: '4px 6px' }}>{row.shoulder}</td>
                          <td style={{ padding: '4px 6px' }}>{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Pin Code Delivery & COD Checker */}
            <form
              onSubmit={handleCheckPincode}
              style={{
                padding: 12,
                borderRadius: 12,
                background: '#ebe8e1',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
                <MapPin size={14} color="#a98958" /> Check Express Delivery &amp; COD Availability
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Enter Indian PIN (e.g. 400001) or Global Zip"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid rgba(0,0,0,0.15)',
                    background: '#fff',
                    fontSize: 12,
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    background: '#111',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Check
                </button>
              </div>
              {pinStatus && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 11,
                    color: pinStatus.ok ? '#1e4620' : '#9c3217',
                    fontWeight: 600,
                  }}
                >
                  {pinStatus.ok && <CheckCircle2 size={13} />}
                  <span>{pinStatus.text}</span>
                </div>
              )}
            </form>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 4, flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAdd}
                style={{
                  flex: '1 1 180px',
                  padding: '14px 20px',
                  borderRadius: 999,
                  background: product.stock > 0 ? '#111111' : '#999',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <ShoppingBag size={15} />
                {product.stock > 0
                  ? `Add to Bag — ${formatPrice(product.price, currency)}`
                  : 'Sold Out'}
              </button>

              {product.stock > 0 && onBuyNow && (
                <button
                  type="button"
                  onClick={() => {
                    onBuyNow(product, selectedSize, activeColor.name);
                    onClose();
                  }}
                  style={{
                    flex: '1 1 160px',
                    padding: '14px 18px',
                    borderRadius: 999,
                    background: '#0f5c3e',
                    color: '#fff',
                    fontSize: 12.5,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Buy Now (UPI / Card)
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 999,
                  border: '1px solid rgba(0,0,0,0.16)',
                  background: '#fff',
                  color: isWishlisted ? '#0f5c3e' : '#111',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12,
                color: '#5f5d58',
              }}
            >
              <ShieldCheck size={15} color="#a98958" />
              {product.fabric}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
