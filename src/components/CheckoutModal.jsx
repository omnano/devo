import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Lock,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  Globe2,
  QrCode,
  ShieldCheck,
  Zap,
  Loader2,
  Printer,
  Truck,
  AlertCircle,
} from 'lucide-react';
import { formatPrice } from '../data/products';
import {
  DEFAULT_GATEWAY_CONFIG,
  detectCardNetwork,
  formatCardNumber,
  validateLuhn,
  validateUpiId,
  calculateEmi,
  generateGatewayTxnId,
} from '../utils/paymentGateway';

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM / Cred'];
const UPI_HANDLES = ['@okicici', '@ybl', '@paytm', '@oksbi'];
const BANKS = ['HDFC Bank', 'ICICI Bank', 'SBI YONO', 'Axis Bank', 'Kotak Bank', 'Simpl Pay-in-3', 'LazyPay'];

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  totals,
  currency,
  gatewayConfig = DEFAULT_GATEWAY_CONFIG,
  initialPayTab,
  onCompleteOrder,
  onTrackOrder,
}) {
  const enabledTabs = Object.entries(gatewayConfig.methods)
    .filter(([, on]) => on)
    .map(([k]) => k);

  const defaultTabForRegion = (mode) => {
    if (initialPayTab && enabledTabs.includes(initialPayTab)) return initialPayTab;
    if (mode === 'global' && enabledTabs.includes('global')) return 'global';
    return enabledTabs[0] || 'upi';
  };

  const [regionMode, setRegionMode] = useState(currency === 'INR' ? 'india' : 'global');
  const [step, setStep] = useState('shipping'); // shipping | payment | otp | processing | done
  const [completedOrder, setCompletedOrder] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Shipping fields
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    postal: '',
    country: currency === 'INR' ? 'India' : 'United Kingdom',
  });

  // Payment method state
  const [payTab, setPayTab] = useState(() =>
    defaultTabForRegion(currency === 'INR' ? 'india' : 'global')
  );
  const [upiSubMode, setUpiSubMode] = useState('qr'); // qr | id
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(null);
  const [qrSeconds, setQrSeconds] = useState(299);

  const [cardData, setCardData] = useState({
    number: '4111 1111 1111 1111',
    name: 'AARAV KAPOOR',
    expiry: '08/29',
    cvv: '842',
    emiPlan: 'full',
  });
  const [otpInput, setOtpInput] = useState('123456');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [globalWallet, setGlobalWallet] = useState('Apple Pay');

  // Reset modal cleanly whenever opened
  useEffect(() => {
    if (isOpen) {
      const mode = currency === 'INR' ? 'india' : 'global';
      setRegionMode(mode);
      setStep('shipping');
      setCompletedOrder(null);
      setErrorMsg('');
      setQrSeconds(299);
      setPayTab(defaultTabForRegion(mode));
      setForm((prev) => ({
        ...prev,
        country: mode === 'india' ? 'India' : prev.country === 'India' ? 'United Kingdom' : prev.country,
      }));
    }
  }, [isOpen, initialPayTab]);

  // Countdown timer for UPI Dynamic QR
  useEffect(() => {
    if (!isOpen || step !== 'payment' || payTab !== 'upi' || upiSubMode !== 'qr') return;
    const timer = setInterval(() => {
      setQrSeconds((s) => (s > 1 ? s - 1 : 299));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step, payTab, upiSubMode]);

  if (!isOpen) return null;

  const baseTotal = totals.total || 0;
  const isUpiBonus = payTab === 'upi' && gatewayConfig.upiDiscountPct > 0;
  const codFee =
    payTab === 'cod' && baseTotal < gatewayConfig.codFreeThreshold
      ? gatewayConfig.codFee
      : 0;
  const upiSavings = isUpiBonus
    ? Math.round((baseTotal * gatewayConfig.upiDiscountPct) / 100)
    : 0;
  const finalPayable = Math.max(0, baseTotal - upiSavings + codFee);
  const emiInfo =
    payTab === 'card'
      ? calculateEmi(finalPayable, cardData.emiPlan)
      : { months: 1, interestPct: 0, monthly: finalPayable, total: finalPayable };
  const detectedNetwork = detectCardNetwork(cardData.number);

  const isIndiaPin = /^\d{6}$/.test(form.postal.trim());

  const handleRegionSwitch = (mode) => {
    setRegionMode(mode);
    setErrorMsg('');
    if (mode === 'india') {
      setForm((prev) => ({ ...prev, country: 'India' }));
      setPayTab(enabledTabs.includes('upi') ? 'upi' : enabledTabs[0] || 'card');
    } else {
      setForm((prev) => ({
        ...prev,
        country: prev.country === 'India' ? 'United Kingdom' : prev.country,
      }));
      setPayTab(enabledTabs.includes('global') ? 'global' : enabledTabs[0] || 'card');
    }
  };

  const handleVerifyUpi = () => {
    setErrorMsg('');
    const res = validateUpiId(upiId);
    if (!res.valid) {
      setUpiVerified(null);
      setErrorMsg(res.message);
    } else {
      setUpiVerified(res);
    }
  };

  const appendUpiHandle = (handle) => {
    const base = upiId.split('@')[0] || form.fullName.toLowerCase().replace(/\s+/g, '.') || 'client';
    const next = `${base}${handle}`;
    setUpiId(next);
    setUpiVerified(validateUpiId(next));
    setErrorMsg('');
  };

  const fillTestCard = (type) => {
    setErrorMsg('');
    if (type === 'rupay') {
      setCardData({ ...cardData, number: '6070 9810 2345 6786', expiry: '11/28', cvv: '421' });
    } else if (type === 'mc') {
      setCardData({ ...cardData, number: '5412 7512 3412 3452', expiry: '06/29', cvv: '719' });
    } else {
      setCardData({ ...cardData, number: '4111 1111 1111 1111', expiry: '08/29', cvv: '842' });
    }
  };

  const getPaymentLabel = () => {
    if (payTab === 'upi') {
      return upiSubMode === 'qr'
        ? `UPI QR (${upiApp})`
        : `UPI ID (${upiId || `${upiApp}@upi`})`;
    }
    if (payTab === 'card') {
      const last4 = cardData.number.replace(/\D/g, '').slice(-4) || '6789';
      return cardData.emiPlan === 'full'
        ? `${detectedNetwork} ••${last4}`
        : `${detectedNetwork} ${cardData.emiPlan.toUpperCase()} EMI ••${last4}`;
    }
    if (payTab === 'netbanking') return `${selectedBank}`;
    if (payTab === 'cod') return 'Cash / UPI on Delivery';
    return `${globalWallet} (${gatewayConfig.globalGateway})`;
  };

  const finalizeOrder = () => {
    setStep('processing');
    setTimeout(() => {
      const gatewayUsed =
        payTab === 'global' ? gatewayConfig.globalGateway : gatewayConfig.indiaGateway;
      const orderId = `DV-${Math.floor(1000 + Math.random() * 9000)}`;
      const txnId = generateGatewayTxnId(payTab, gatewayUsed);
      const orderPayload = {
        id: orderId,
        txnId,
        gateway: payTab === 'cod' ? 'DEVO Logistics COD' : gatewayUsed,
        paymentStatus: payTab === 'cod' ? 'COD Pending' : 'Paid',
        customer: form.fullName || 'DEVO Client',
        phone: form.phone,
        email: form.email,
        city: `${form.city}, ${form.country}`,
        paymentMethod: getPaymentLabel(),
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          size: i.size,
          qty: i.qty,
          price: i.price,
        })),
        total: Math.round(emiInfo.total),
        status: 'Processing',
        date: new Date().toISOString().slice(0, 10),
      };
      setCompletedOrder(orderPayload);
      onCompleteOrder(orderPayload);
      setStep('done');
    }, 1100);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (payTab === 'upi' && upiSubMode === 'id') {
      const res = validateUpiId(upiId);
      if (!res.valid) {
        setErrorMsg(res.message);
        return;
      }
      setUpiVerified(res);
    }

    if (payTab === 'card') {
      if (!validateLuhn(cardData.number)) {
        setErrorMsg('Invalid card number checksum. Click a Test Card preset or check digits.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardData.expiry.trim())) {
        setErrorMsg('Enter expiry in MM/YY format.');
        return;
      }
      if (cardData.cvv.trim().length < 3) {
        setErrorMsg('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      setStep('otp');
      return;
    }

    if (payTab === 'cod' && regionMode === 'india' && form.postal && !isIndiaPin) {
      setErrorMsg('Cash on Delivery requires a valid 6-digit Indian PIN code.');
      return;
    }

    finalizeOrder();
  };

  const handleConfirmOtp = (e) => {
    e.preventDefault();
    if (otpInput.trim().length < 4) {
      setErrorMsg('Enter the 6-digit 3D-Secure OTP (sandbox: 123456).');
      return;
    }
    setErrorMsg('');
    finalizeOrder();
  };

  const mins = String(Math.floor(qrSeconds / 60)).padStart(2, '0');
  const secs = String(qrSeconds % 60).padStart(2, '0');

  const inputStyle = {
    width: '100%',
    padding: '10px 13px',
    borderRadius: 8,
    border: '1px solid rgba(17,17,17,0.18)',
    background: '#fff',
    fontSize: 13,
    outline: 'none',
  };

  const activeGatewayLabel =
    payTab === 'global' ? gatewayConfig.globalGateway : gatewayConfig.indiaGateway;

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 840, padding: '28px 30px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="DEVO Checkout"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: '999px',
            background: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} />
        </button>

        {step === 'processing' && (
          <div style={{ textAlign: 'center', padding: '56px 20px' }}>
            <Loader2 size={46} color="#111111" style={{ margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', color: '#707072' }}>
              CONNECTING TO {activeGatewayLabel.toUpperCase()} GATEWAY
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginTop: 8, textTransform: 'uppercase' }}>
              Authorizing {formatPrice(emiInfo.total, currency)}...
            </h3>
            <p style={{ fontSize: 13, color: '#707072', marginTop: 6 }}>
              Please do not close this window while we confirm your {getPaymentLabel()} transaction.
            </p>
          </div>
        )}

        {step === 'otp' && (
          <form onSubmit={handleConfirmOtp} style={{ maxWidth: 440, margin: '24px auto', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: '#0f5c3e', fontWeight: 700 }}>
              {detectedNetwork} 3D-SECURE · {activeGatewayLabel.toUpperCase()}
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, marginTop: 6, textTransform: 'uppercase' }}>
              Verify Bank OTP
            </h2>
            <p style={{ fontSize: 13, color: '#707072', marginTop: 8 }}>
              Enter the 6-digit OTP for <strong>{formatPrice(emiInfo.total, currency)}</strong>{' '}
              (Sandbox OTP: <strong>123456</strong>).
            </p>

            <input
              type="text"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              style={{
                ...inputStyle,
                textAlign: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: 22,
                letterSpacing: '0.35em',
                marginTop: 18,
              }}
            />

            {errorMsg && (
              <div style={{ marginTop: 10, color: '#b42318', fontSize: 12, fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                onClick={() => {
                  setStep('payment');
                  setErrorMsg('');
                }}
                style={{
                  padding: '13px 20px',
                  borderRadius: 999,
                  border: '1px solid rgba(0,0,0,0.2)',
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                Back
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: 999,
                  background: '#111111',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13,
                  textTransform: 'uppercase',
                }}
              >
                Verify &amp; Pay {formatPrice(emiInfo.total, currency)}
              </button>
            </div>
          </form>
        )}

        {step === 'done' && completedOrder && (
          <div style={{ padding: '18px 8px' }}>
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2 size={52} color="#0f5c3e" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#0f5c3e', letterSpacing: '0.14em', fontWeight: 700 }}>
                {completedOrder.paymentStatus.toUpperCase()} · {completedOrder.gateway.toUpperCase()}
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 800, marginTop: 4, textTransform: 'uppercase' }}>
                Order Confirmed — {completedOrder.id}
              </h2>
              <p style={{ color: '#707072', fontSize: 13.5, marginTop: 6 }}>
                Thank you, <strong>{completedOrder.customer}</strong>. Tax invoice &amp; dispatch details generated below.
              </p>
            </div>

            <div style={{ marginTop: 20, padding: 18, borderRadius: 10, background: '#f5f5f5', fontSize: 13 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, paddingBottom: 12, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#707072' }}>Transaction Ref</div>
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{completedOrder.txnId}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#707072' }}>Payment Method</div>
                  <strong>{completedOrder.paymentMethod}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#707072' }}>Destination</div>
                  <strong>{completedOrder.city}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#707072' }}>Amount</div>
                  <strong style={{ fontFamily: 'var(--font-mono)' }}>{formatPrice(completedOrder.total, currency)}</strong>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                {completedOrder.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 12.5 }}>
                    <span>
                      {item.qty}× {item.name} ({item.size})
                    </span>
                    <strong>{formatPrice(item.price * item.qty, currency)}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22, justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onTrackOrder) onTrackOrder(completedOrder.id);
                }}
                style={{
                  padding: '13px 22px',
                  borderRadius: 999,
                  background: '#0f5c3e',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 12,
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Truck size={15} /> Track This Order
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  padding: '13px 20px',
                  borderRadius: 999,
                  border: '1px solid rgba(0,0,0,0.2)',
                  fontWeight: 700,
                  fontSize: 12,
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                }}
              >
                <Printer size={15} /> Print Invoice
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '13px 24px',
                  borderRadius: 999,
                  background: '#111111',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 12,
                  textTransform: 'uppercase',
                }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}

        {(step === 'shipping' || step === 'payment') && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18, paddingRight: 40 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', color: '#707072', textTransform: 'uppercase' }}>
                  DEVO CHECKOUT · {step === 'shipping' ? 'STEP 1 OF 2' : `STEP 2 OF 2 · ${activeGatewayLabel.toUpperCase()}`}
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, textTransform: 'uppercase', marginTop: 2 }}>
                  {step === 'shipping' ? 'Delivery Destination' : 'Payment Gateway'}
                </h2>
              </div>

              <div style={{ display: 'inline-flex', padding: 4, borderRadius: 999, background: '#f0f0f0', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => handleRegionSwitch('india')}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    background: regionMode === 'india' ? '#111111' : 'transparent',
                    color: regionMode === 'india' ? '#ffffff' : '#333333',
                  }}
                >
                  India (INR)
                </button>
                <button
                  type="button"
                  onClick={() => handleRegionSwitch('global')}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    background: regionMode === 'global' ? '#111111' : 'transparent',
                    color: regionMode === 'global' ? '#ffffff' : '#333333',
                  }}
                >
                  International (DHL)
                </button>
              </div>
            </div>

            {step === 'shipping' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setErrorMsg('');
                  setStep('payment');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 13 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Full Name *
                    </label>
                    <input
                      required
                      style={inputStyle}
                      placeholder={regionMode === 'india' ? 'Arjun Verma' : 'Liam Carter'}
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Mobile / WhatsApp (OTP &amp; Tracking) *
                    </label>
                    <input
                      required
                      style={inputStyle}
                      placeholder={regionMode === 'india' ? '+91 98201 44512' : '+44 7700 900077'}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      style={inputStyle}
                      placeholder="you@domain.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Street Address / Apartment / Landmark *
                  </label>
                  <input
                    required
                    style={inputStyle}
                    placeholder={
                      regionMode === 'india'
                        ? '14 Pali Hill, Bandra West'
                        : '221B Baker Street, Marylebone'
                    }
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      City &amp; State *
                    </label>
                    <input
                      required
                      style={inputStyle}
                      placeholder={regionMode === 'india' ? 'Mumbai, MH' : 'London'}
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      {regionMode === 'india' ? '6-Digit PIN Code *' : 'Postal / ZIP Code *'}
                    </label>
                    <input
                      required
                      style={inputStyle}
                      placeholder={regionMode === 'india' ? '400050' : 'NW1 6XE'}
                      value={form.postal}
                      onChange={(e) => setForm({ ...form, postal: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Country *
                    </label>
                    <input
                      required
                      style={inputStyle}
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 4, padding: '12px 16px', borderRadius: 10, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>
                    {items.reduce((s, i) => s + i.qty, 0)} items ·{' '}
                    {regionMode === 'india' ? 'Pan-India Express Air' : 'DHL Worldwide Express'}
                  </span>
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 16 }}>
                    {formatPrice(baseTotal, currency)}
                  </strong>
                </div>

                <button
                  type="submit"
                  style={{
                    padding: '15px',
                    borderRadius: 999,
                    background: '#111111',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 13,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Continue to Payment Methods
                </button>
              </form>
            ) : (
              <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                {/* Enabled Payment Tabs */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 8 }}>
                  {[
                    { id: 'upi', label: 'UPI Instant', badge: gatewayConfig.upiDiscountPct ? `${gatewayConfig.upiDiscountPct}% OFF` : '0 Fee', icon: Smartphone },
                    { id: 'card', label: 'Cards / EMI', badge: 'RuPay/Visa', icon: CreditCard },
                    { id: 'netbanking', label: 'BNPL / Bank', badge: '0% EMI', icon: Building2 },
                    { id: 'cod', label: 'Cash on Delivery', badge: 'India', icon: Banknote },
                    { id: 'global', label: 'Global Pay', badge: 'USD/GBP', icon: Globe2 },
                  ]
                    .filter((t) => gatewayConfig.methods[t.id])
                    .map((tab) => {
                      const Icon = tab.icon;
                      const active = payTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setPayTab(tab.id);
                            setErrorMsg('');
                          }}
                          style={{
                            padding: '11px 10px',
                            borderRadius: 10,
                            border: active ? '2px solid #111111' : '1px solid rgba(17,17,17,0.14)',
                            background: active ? '#111111' : '#ffffff',
                            color: active ? '#ffffff' : '#111111',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 5,
                            textAlign: 'left',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <Icon size={16} color={active ? '#c6a56b' : '#333333'} />
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 9,
                                padding: '2px 6px',
                                borderRadius: 999,
                                background: tab.id === 'upi' ? '#0f5c3e' : active ? 'rgba(255,255,255,0.16)' : '#f0f0f0',
                                color: tab.id === 'upi' || active ? '#ffffff' : '#333333',
                              }}
                            >
                              {tab.badge}
                            </span>
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 700 }}>{tab.label}</span>
                        </button>
                      );
                    })}
                </div>

                {/* UPI Panel */}
                {payTab === 'upi' && (
                  <div style={{ padding: 18, borderRadius: 10, background: '#f5f5f5', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#0f5c3e' }}>
                        <Zap size={14} /> {gatewayConfig.upiDiscountPct}% Prepaid UPI Discount (-{formatPrice(upiSavings, currency)})
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {UPI_APPS.map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 999,
                              fontSize: 11,
                              fontWeight: 600,
                              background: upiApp === app ? '#111111' : '#ffffff',
                              color: upiApp === app ? '#ffffff' : '#111111',
                              border: '1px solid rgba(0,0,0,0.12)',
                            }}
                          >
                            {app}
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setUpiSubMode('qr');
                            setErrorMsg('');
                          }}
                          style={{
                            flex: 1,
                            padding: '8px',
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 700,
                            background: upiSubMode === 'qr' ? '#0f5c3e' : '#ffffff',
                            color: upiSubMode === 'qr' ? '#ffffff' : '#111111',
                          }}
                        >
                          Scan UPI QR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUpiSubMode('id');
                            setErrorMsg('');
                          }}
                          style={{
                            flex: 1,
                            padding: '8px',
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 700,
                            background: upiSubMode === 'id' ? '#0f5c3e' : '#ffffff',
                            color: upiSubMode === 'id' ? '#ffffff' : '#111111',
                          }}
                        >
                          Enter UPI ID
                        </button>
                      </div>

                      {upiSubMode === 'id' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input
                              style={inputStyle}
                              placeholder="arjun@okicici"
                              value={upiId}
                              onChange={(e) => {
                                setUpiId(e.target.value);
                                setUpiVerified(null);
                              }}
                            />
                            <button
                              type="button"
                              onClick={handleVerifyUpi}
                              style={{
                                padding: '0 14px',
                                borderRadius: 8,
                                background: '#111111',
                                color: '#fff',
                                fontSize: 12,
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Verify VPA
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {UPI_HANDLES.map((h) => (
                              <button
                                key={h}
                                type="button"
                                onClick={() => appendUpiHandle(h)}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: 6,
                                  background: '#ffffff',
                                  border: '1px solid rgba(0,0,0,0.12)',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 10,
                                }}
                              >
                                {h}
                              </button>
                            ))}
                          </div>
                          {upiVerified && (
                            <div style={{ fontSize: 11.5, color: '#0f5c3e', fontWeight: 700 }}>
                              ✓ Verified: {upiVerified.holder} ({upiVerified.bank})
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div style={{ background: '#ffffff', padding: 16, borderRadius: 10, textAlign: 'center', border: '1px solid rgba(0,0,0,0.08)' }}>
                      <div style={{ display: 'inline-flex', padding: 10, borderRadius: 10, background: '#f5f5f5', border: '1px dashed #111' }}>
                        <QrCode size={90} color="#111111" strokeWidth={1.5} />
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginTop: 8 }}>
                        DEVO · {formatPrice(finalPayable, currency)} · {mins}:{secs}
                      </div>
                      <div style={{ fontSize: 11, color: '#707072', marginTop: 2 }}>
                        {gatewayConfig.indiaGateway} UPI · devo.atelier@icici
                      </div>
                    </div>
                  </div>
                )}

                {/* Card + Live Preview + Luhn + EMI */}
                {payTab === 'card' && (
                  <div style={{ padding: 18, borderRadius: 10, background: '#f5f5f5', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, alignItems: 'center' }}>
                    <div
                      style={{
                        borderRadius: 14,
                        padding: 20,
                        background: 'linear-gradient(135deg, #111113 0%, #26262b 100%)',
                        color: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 18,
                        boxShadow: '0 14px 30px rgba(0,0,0,0.18)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#c6a56b' }}>
                          {gatewayConfig.indiaGateway.toUpperCase()} SECURE
                        </span>
                        <span style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700 }}>{detectedNetwork}</span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16.5, letterSpacing: '0.12em' }}>
                        {cardData.number || '•••• •••• •••• ••••'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                        <span>{cardData.name || 'CARDHOLDER'}</span>
                        <span>EXP {cardData.expiry || 'MM/YY'}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => fillTestCard('rupay')} style={{ padding: '4px 9px', borderRadius: 6, background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)', fontSize: 10.5, fontWeight: 600 }}>
                          Test RuPay
                        </button>
                        <button type="button" onClick={() => fillTestCard('visa')} style={{ padding: '4px 9px', borderRadius: 6, background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)', fontSize: 10.5, fontWeight: 600 }}>
                          Test Visa
                        </button>
                        <button type="button" onClick={() => fillTestCard('mc')} style={{ padding: '4px 9px', borderRadius: 6, background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)', fontSize: 10.5, fontWeight: 600 }}>
                          Test Mastercard
                        </button>
                      </div>

                      <input
                        style={inputStyle}
                        placeholder="Card Number"
                        value={cardData.number}
                        onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
                      />
                      <input
                        style={inputStyle}
                        placeholder="Name on Card"
                        value={cardData.name}
                        onChange={(e) => setCardData({ ...cardData, name: e.target.value.toUpperCase() })}
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <input
                          style={inputStyle}
                          placeholder="MM/YY"
                          value={cardData.expiry}
                          onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                        />
                        <input
                          style={inputStyle}
                          placeholder="CVV"
                          maxLength={4}
                          value={cardData.cvv}
                          onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '') })}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {[
                          { id: 'full', label: 'Full' },
                          { id: '3m', label: `3M 0% EMI (${formatPrice(calculateEmi(finalPayable, '3m').monthly, currency)}/mo)` },
                          { id: '6m', label: `6M EMI (${formatPrice(calculateEmi(finalPayable, '6m').monthly, currency)}/mo)` },
                        ].map((plan) => (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setCardData({ ...cardData, emiPlan: plan.id })}
                            style={{
                              padding: '6px 9px',
                              borderRadius: 6,
                              fontSize: 10.5,
                              fontWeight: 700,
                              background: cardData.emiPlan === plan.id ? '#111111' : '#ffffff',
                              color: cardData.emiPlan === plan.id ? '#ffffff' : '#111111',
                              border: '1px solid rgba(0,0,0,0.12)',
                            }}
                          >
                            {plan.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* NetBanking & Pay Later */}
                {payTab === 'netbanking' && (
                  <div style={{ padding: 18, borderRadius: 10, background: '#f5f5f5' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                      Select Bank or Pay-in-3 Wallet ({gatewayConfig.indiaGateway})
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 }}>
                      {BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          style={{
                            padding: '11px',
                            borderRadius: 8,
                            background: selectedBank === bank ? '#111111' : '#ffffff',
                            color: selectedBank === bank ? '#ffffff' : '#111111',
                            border: '1px solid rgba(0,0,0,0.12)',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                    <div style={{ marginTop: 12, fontSize: 12, color: '#555' }}>
                      Simpl &amp; LazyPay split into 3 interest-free installments of{' '}
                      <strong>{formatPrice(finalPayable / 3, currency)}</strong>.
                    </div>
                  </div>
                )}

                {/* Cash on Delivery */}
                {payTab === 'cod' && (
                  <div style={{ padding: 18, borderRadius: 10, background: '#f5f5f5', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      Pan-India Cash or Courier UPI on Delivery
                    </div>
                    <p style={{ fontSize: 13, color: '#555' }}>
                      {codFee === 0
                        ? `Eligible for FREE Cash on Delivery at PIN ${form.postal || 'India'}. Pay cash or scan courier UPI QR on arrival.`
                        : `Orders under ₹${gatewayConfig.codFreeThreshold.toLocaleString('en-IN')} include a ₹${gatewayConfig.codFee} COD fee (switch to UPI Instant for ₹0 fee + ${gatewayConfig.upiDiscountPct}% off).`}
                    </p>
                  </div>
                )}

                {/* Global Wallets */}
                {payTab === 'global' && (
                  <div style={{ padding: 18, borderRadius: 10, background: '#f5f5f5', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      {gatewayConfig.globalGateway} (USD / GBP / EUR / AED)
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {['Apple Pay', 'PayPal Express', 'Stripe Global Card', 'Google Pay Global'].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setGlobalWallet(w)}
                          style={{
                            padding: '10px 15px',
                            borderRadius: 8,
                            background: globalWallet === w ? '#111111' : '#ffffff',
                            color: globalWallet === w ? '#ffffff' : '#111111',
                            border: '1px solid rgba(0,0,0,0.14)',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 14px', borderRadius: 8, background: '#fef2f2', color: '#b42318', fontSize: 12.5, fontWeight: 600 }}>
                    <AlertCircle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Final Payable Bar */}
                <div style={{ padding: '12px 16px', borderRadius: 10, background: '#efefef', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 13 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={16} color="#0f5c3e" />
                    {activeGatewayLabel} · {getPaymentLabel()}
                  </span>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16 }}>
                    Payable: {formatPrice(emiInfo.total, currency)}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('shipping');
                      setErrorMsg('');
                    }}
                    style={{
                      padding: '14px 20px',
                      borderRadius: 999,
                      border: '1px solid rgba(0,0,0,0.2)',
                      fontWeight: 600,
                      fontSize: 13,
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '15px',
                      borderRadius: 999,
                      background: '#111111',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 13,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    <Lock size={15} />
                    {payTab === 'card'
                      ? `Continue to 3DS OTP — ${formatPrice(emiInfo.total, currency)}`
                      : payTab === 'cod'
                        ? `Confirm COD Order — ${formatPrice(emiInfo.total, currency)}`
                        : `Pay Now — ${formatPrice(emiInfo.total, currency)}`}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
