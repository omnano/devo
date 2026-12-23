import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowRight, Gift, Zap } from 'lucide-react';
import { formatPrice, FREE_SHIPPING_INR, GIFT_THRESHOLD_INR } from '../data/products';

const PROMO_PILLS = [
  { code: 'DEVO15', label: 'DEVO15 (15% OFF)' },
  { code: 'UPI5', label: 'UPI5 (₹300 OFF)' },
  { code: 'GLOBAL20', label: 'GLOBAL20 (20% OFF)' },
];

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  currency,
  promoCode,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) {
  const [codeInput, setCodeInput] = useState(promoCode || '');
  const [promoMsg, setPromoMsg] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  let discount = 0;
  if (promoCode === 'DEVO15') discount = subtotal * 0.15;
  if (promoCode === 'UPI5') discount = Math.min(300, subtotal);
  if (promoCode === 'GLOBAL20') discount = subtotal * 0.2;

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping =
    afterDiscount >= FREE_SHIPPING_INR || afterDiscount === 0
      ? 0
      : currency === 'INR'
        ? 199
        : 1200;
  const total = afterDiscount + shipping;
  const unlockedGift = afterDiscount >= GIFT_THRESHOLD_INR;
  const progressPct = Math.min(100, (afterDiscount / GIFT_THRESHOLD_INR) * 100);

  const applyCodeValue = (raw) => {
    const cleaned = raw.trim().toUpperCase();
    setCodeInput(cleaned);
    if (cleaned === 'DEVO15') {
      onApplyPromo('DEVO15');
      setPromoMsg('15% DEVO welcome discount applied!');
    } else if (cleaned === 'UPI5') {
      onApplyPromo('UPI5');
      setPromoMsg('₹300 instant voucher applied!');
    } else if (cleaned === 'GLOBAL20') {
      onApplyPromo('GLOBAL20');
      setPromoMsg('20% Global Launch privilege applied!');
    } else if (!cleaned) {
      onApplyPromo('');
      setPromoMsg('');
    } else {
      setPromoMsg('Try DEVO15, UPI5, or GLOBAL20');
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={18} color="#a98958" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>
              DEVO BAG ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            style={{
              width: 34,
              height: 34,
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* 2-Tier Reward Progress Bar */}
        <div style={{ padding: '14px 24px', background: '#17171b', borderBottom: '1px solid var(--border-dark)' }}>
          <div style={{ fontSize: 12, color: '#e6e2d8', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Gift size={14} color="#a98958" />
            {unlockedGift ? (
              <span>Unlocked: <strong>Free Express + Complimentary DEVO Canvas Tote</strong></span>
            ) : afterDiscount >= FREE_SHIPPING_INR ? (
              <span>
                Free Express unlocked! Add{' '}
                <strong>{formatPrice(GIFT_THRESHOLD_INR - afterDiscount, currency)}</strong> for a free DEVO Tote
              </span>
            ) : (
              <span>
                Add <strong>{formatPrice(FREE_SHIPPING_INR - afterDiscount, currency)}</strong> for Free Pan-India Express
              </span>
            )}
          </div>
          <div style={{ height: 5, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'var(--accent)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', padding: 24, color: 'var(--text-muted-light)' }}>
              <ShoppingBag size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ fontSize: 15, fontWeight: 600, color: '#fff' }}>Your DEVO bag is empty</p>
              <p style={{ fontSize: 13, marginTop: 6 }}>
                Add garments from Drop 04 or try the interactive Fit Finder.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.color}`}
                style={{
                  display: 'flex',
                  gap: 14,
                  paddingBottom: 16,
                  borderBottom: '1px solid var(--border-dark)',
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: 78,
                    height: 100,
                    objectFit: 'cover',
                    borderRadius: 10,
                    background: '#eceae4',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>{item.name}</h4>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item)}
                        aria-label="Remove item"
                        style={{ color: '#8e8b82' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        color: 'var(--text-muted-light)',
                        marginTop: 4,
                      }}
                    >
                      SIZE: {item.size} • {item.color}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-dark)',
                        borderRadius: 999,
                        padding: '2px 6px',
                        gap: 10,
                      }}
                    >
                      <button type="button" onClick={() => onUpdateQty(item, -1)} aria-label="Decrease">
                        <Minus size={13} />
                      </button>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{item.qty}</span>
                      <button type="button" onClick={() => onUpdateQty(item, 1)} aria-label="Increase">
                        <Plus size={13} />
                      </button>
                    </div>

                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600 }}>
                      {formatPrice(item.price * item.qty, currency)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div style={{ padding: '16px 24px 22px', borderTop: '1px solid var(--border-dark)', background: '#151519' }}>
            {/* Quick-apply Promo Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {PROMO_PILLS.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => applyCodeValue(p.code)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    background: promoCode === p.code ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyCodeValue(codeInput);
              }}
              style={{ display: 'flex', gap: 8, marginBottom: 8 }}
            >
              <div style={{ position: 'relative', flex: 1 }}>
                <Tag
                  size={14}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8e8b82' }}
                />
                <input
                  type="text"
                  placeholder="Enter promo code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 34px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid var(--border-dark)',
                    color: '#fff',
                    fontSize: 12,
                    outline: 'none',
                  }}
                />
              </div>
              <button
                type="submit"
                style={{
                  padding: '0 16px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.12)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Apply
              </button>
            </form>
            {promoMsg && (
              <div style={{ fontSize: 11, color: '#d6bc8e', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                {promoMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted-light)' }}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#90b89e' }}>
                  <span>Promo ({promoCode})</span>
                  <span>-{formatPrice(discount, currency)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted-light)' }}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : formatPrice(shipping, currency)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 16,
                  fontWeight: 700,
                  paddingTop: 8,
                  borderTop: '1px solid var(--border-dark)',
                }}
              >
                <span>Total</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{formatPrice(total, currency)}</span>
              </div>
              <div style={{ fontSize: 11, color: '#90b89e', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Zap size={12} />
                Pay via UPI at checkout for extra 5% privilege ({formatPrice(total * 0.95, currency)})
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => onCheckout({ subtotal, discount, shipping, total })}
            >
              Checkout (UPI / Card / COD / Global) <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
