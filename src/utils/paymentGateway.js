export const DEFAULT_GATEWAY_CONFIG = {
  indiaGateway: 'Razorpay', // Razorpay | Cashfree | PhonePe PG
  globalGateway: 'Stripe Global', // Stripe Global | PayPal Commerce
  upiDiscountPct: 5,
  codFreeThreshold: 2999,
  codFee: 99,
  methods: {
    upi: true,
    card: true,
    netbanking: true,
    cod: true,
    global: true,
  },
  mode: 'sandbox', // sandbox | live-ready
};

export function detectCardNetwork(rawNumber = '') {
  const digits = rawNumber.replace(/\D/g, '');
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^4/.test(digits)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'AMEX';
  return 'Card';
}

export function formatCardNumber(raw = '') {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function validateLuhn(raw = '') {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function validateUpiId(vpa = '') {
  const trimmed = vpa.trim();
  const match = /^([a-zA-Z0-9._-]{2,})@([a-zA-Z0-9]{2,})$/.exec(trimmed);
  if (!match) return { valid: false, message: 'Enter valid UPI ID (e.g. name@okicici)' };
  const handle = match[2].toLowerCase();
  const bankMap = {
    okicici: 'ICICI Bank (Google Pay)',
    okhdfcbank: 'HDFC Bank (Google Pay)',
    oksbi: 'State Bank of India',
    okaxis: 'Axis Bank',
    ybl: 'Yes Bank (PhonePe)',
    ibl: 'ICICI Bank (PhonePe)',
    axl: 'Axis Bank (PhonePe)',
    paytm: 'Paytm Payments Bank',
    upi: 'BHIM UPI',
  };
  return {
    valid: true,
    bank: bankMap[handle] || `${handle.toUpperCase()} UPI Handle`,
    holder: match[1].replace(/[._-]/g, ' ').toUpperCase(),
  };
}

export function calculateEmi(amountInr, plan) {
  if (plan === '3m') {
    return { months: 3, interestPct: 0, monthly: Math.round(amountInr / 3), total: amountInr };
  }
  if (plan === '6m') {
    const total = Math.round(amountInr * 1.045);
    return { months: 6, interestPct: 12, monthly: Math.round(total / 6), total };
  }
  if (plan === '9m') {
    const total = Math.round(amountInr * 1.07);
    return { months: 9, interestPct: 14, monthly: Math.round(total / 9), total };
  }
  return { months: 1, interestPct: 0, monthly: amountInr, total: amountInr };
}

export function generateGatewayTxnId(payTab, gatewayName = 'Razorpay') {
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  if (payTab === 'cod') return `COD-${rand}`;
  if (payTab === 'global') return `PI_${rand}`;
  if (gatewayName === 'Cashfree') return `CF_${rand}`;
  if (gatewayName === 'PhonePe PG') return `PPE_${rand}`;
  return `pay_RZP${rand}`;
}
