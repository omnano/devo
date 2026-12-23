import React, { useState, useEffect } from 'react';
import { X, PackageCheck, Truck, Search } from 'lucide-react';
import { formatPrice } from '../data/products';

const STATUS_STEPS = ['Processing', 'Packed', 'Shipped', 'Delivered'];

export default function OrderTrackerModal({
  isOpen,
  onClose,
  orders,
  initialOrderId,
  currency,
}) {
  const [queryId, setQueryId] = useState(orders[0]?.id || 'DV-9042');

  useEffect(() => {
    if (isOpen) {
      setQueryId(initialOrderId || orders[0]?.id || 'DV-9042');
    }
  }, [isOpen, initialOrderId, orders]);

  if (!isOpen) return null;

  const matched = orders.find(
    (o) => o.id.toLowerCase() === queryId.trim().toLowerCase()
  );
  const stepIdx = matched ? Math.max(0, STATUS_STEPS.indexOf(matched.status)) : 0;

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 620, padding: '28px 30px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Track Order"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Order Tracker"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 34,
            height: 34,
            borderRadius: '999px',
            background: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} />
        </button>

        <div className="section-kicker" style={{ marginBottom: 4 }}>
          SELF-SERVICE ORDER TRACKING
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, textTransform: 'uppercase' }}>
          Track Your DEVO Order
        </h2>

        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#707072' }} />
            <input
              type="text"
              placeholder="Enter Order ID (e.g. DV-9042)"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 38px',
                borderRadius: 999,
                border: '1px solid rgba(17,17,17,0.18)',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setQueryId(o.id)}
              style={{
                padding: '8px 12px',
                borderRadius: 999,
                background: queryId.toUpperCase() === o.id ? '#111111' : '#f0f0f0',
                color: queryId.toUpperCase() === o.id ? '#ffffff' : '#111111',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {o.id}
            </button>
          ))}
        </div>

        {matched ? (
          <div style={{ marginTop: 22, padding: 18, borderRadius: 10, background: '#f5f5f5' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
                  {matched.id} • {matched.date}
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {matched.customer} — {matched.city}
                </div>
                <div style={{ fontSize: 12, color: '#707072', marginTop: 2 }}>
                  Paid via {matched.paymentMethod || 'UPI'}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700 }}>
                {formatPrice(matched.total, currency)}
              </div>
            </div>

            {/* 4-Step Progress Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 18 }}>
              {STATUS_STEPS.map((st, idx) => {
                const done = idx <= stepIdx;
                return (
                  <div key={st} style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        height: 5,
                        borderRadius: 999,
                        background: done ? '#0f5c3e' : '#dcdcdc',
                        marginBottom: 6,
                      }}
                    />
                    <div
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 11,
                        fontWeight: done ? 700 : 500,
                        color: done ? '#0f5c3e' : '#707072',
                      }}
                    >
                      {st}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.08)', fontSize: 12.5 }}>
              {matched.items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                  <span>
                    {item.qty}× {item.name} ({item.size})
                  </span>
                  <strong>{formatPrice(item.price * item.qty, currency)}</strong>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 20, padding: 20, borderRadius: 10, background: '#f5f5f5', textAlign: 'center', color: '#707072' }}>
            <PackageCheck size={28} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
            No order found for &ldquo;{queryId}&rdquo;. Try one of the sample IDs above or place an order in Checkout.
          </div>
        )}

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#707072' }}>
          <Truck size={15} color="#0f5c3e" />
          <span>14-day hassle-free exchanges &amp; doorstep pickup across 19,000+ Indian PIN codes.</span>
        </div>
      </div>
    </div>
  );
}
