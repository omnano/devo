import React from 'react';
import { Smartphone, CreditCard, Banknote, Globe2 } from 'lucide-react';
import { COMMUNITY_REVIEWS } from '../data/products';

export default function PaymentAndReviewsSection({
  onOpenCart,
  onOpenTracker,
  onSelectPaymentMethod,
}) {
  const tiles = [
    {
      id: 'upi',
      icon: Smartphone,
      iconColor: '#0f5c3e',
      title: 'Prepaid UPI · 5% Off',
      desc: 'Instant checkout with Google Pay, PhonePe, Paytm, or QR scan with 5% prepaid savings.',
    },
    {
      id: 'card',
      icon: CreditCard,
      iconColor: '#111111',
      title: 'RuPay, Cards & 0% EMI',
      desc: 'RuPay, Visa, Mastercard, NetBanking, and 3-month No-Cost EMI via Simpl & LazyPay.',
    },
    {
      id: 'cod',
      icon: Banknote,
      iconColor: '#111111',
      title: 'Cash / UPI on Delivery',
      desc: 'Free COD across 19,000+ Indian PIN codes on orders above ₹2,999 with 14-day easy returns.',
    },
    {
      id: 'global',
      icon: Globe2,
      iconColor: '#111111',
      title: 'Worldwide DHL Express',
      desc: 'Shop seamlessly in INR, USD, GBP, EUR, or AED via Apple Pay, PayPal, and global cards.',
    },
  ];

  return (
    <section id="payments" className="payment-showcase">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 24 }}>
          <div>
            <div className="section-kicker">INDIA &amp; GLOBAL CHECKOUT</div>
            <h2 className="section-title">
              FAST CHECKOUT &amp; DISPATCH
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onOpenTracker}
              className="clean-outline-btn"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="clean-outline-btn"
              style={{ background: '#111111', color: '#ffffff' }}
            >
              Open Bag
            </button>
          </div>
        </div>

        <div className="payment-cards-grid">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className="payment-tile"
                onClick={() => onSelectPaymentMethod && onSelectPaymentMethod(t.id)}
                style={{ textAlign: 'left', transition: 'transform 0.16s ease' }}
              >
                <Icon size={20} color={t.iconColor} />
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
                <span style={{ marginTop: 'auto', fontSize: 11, fontWeight: 700, textDecoration: 'underline', color: '#111111' }}>
                  Checkout with {t.id.toUpperCase()} →
                </span>
              </button>
            );
          })}
        </div>

        <div className="client-notes-row">
          {COMMUNITY_REVIEWS.map((rev) => (
            <div key={rev.id} className="client-note-item">
              <p className="client-note-quote">&ldquo;{rev.quote}&rdquo;</p>
              <div className="client-note-meta">
                <strong>{rev.name}</strong> · {rev.location}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
