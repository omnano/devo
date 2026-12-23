import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <>
      <section id="top" className="hero-full">
        <div className="hero-full-media">
          <img
            src="./images/hero.jpg"
            alt="DEVO editorial studio model in tailored black blazer"
          />
        </div>

        <div className="hero-left-blur" aria-hidden="true" />

        <div className="hero-full-inner">
          <div className="hero-copy-col">
            <h1 className="hero-title">
              BUILT FOR INDIA.
              <br />
              WORN EVERYWHERE.
            </h1>
            <p className="hero-sub">
              Small-batch outerwear, 520gsm Tiruppur organic cotton, and tailored
              silhouettes engineered for everyday movement.
            </p>
            <div className="hero-cta-row">
              <a href="#catalog" className="btn-primary">
                Shop New Drops <ArrowRight size={15} />
              </a>
              <a href="#lookbook" className="hero-link-subtle">
                Explore Lookbook
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="quiet-trust-bar">
        <div className="quiet-trust-inner">
          <span>Free Pan-India Delivery ₹2,999+</span>
          <span className="trust-sep">·</span>
          <span>Extra 5% Off on Prepaid UPI</span>
          <span className="trust-sep">·</span>
          <span>0% No-Cost EMI &amp; COD Available</span>
          <span className="trust-sep">·</span>
          <span>Global DHL Express · 14-Day Free Returns</span>
        </div>
      </div>
    </>
  );
}
