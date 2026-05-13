import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/layout/Footer';
import heroImage from '../image.png';
import { Zap, BarChart3, Shield, Check } from 'lucide-react';

const features = [
  { 
    title: 'Fast Recharges', 
    body: 'Browse operators, compare plans, and complete payments with secure OTP verification in seconds.',
    icon: <Zap size={24} />
  },
  { 
    title: 'Real-time Tracking', 
    body: 'Monitor every recharge status, payment transaction, and notification from your personalized dark-themed dashboard.',
    icon: <BarChart3 size={24} />
  },
  { 
    title: 'Secure Gateway', 
    body: 'Enterprise-grade security with API Gateway protection, ensuring your financial data and transactions are always safe.',
    icon: <Shield size={24} />
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [showLoginCta, setShowLoginCta] = useState(false);

  const handleSignupClick = () => {
    setShowLoginCta(true);
    setTimeout(() => document.getElementById('landing-auth-cta')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="landing-page">
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-content">
            <span className="eyebrow">Modern recharge experience</span>
            <h1>Fast recharges, intelligent plans, and secure payments—all in one place.</h1>
            <p>
              Launch mobile recharges instantly with a clean dashboard, contextual plan recommendations, and secure OTP payments for every transaction.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={handleSignupClick}>Get Started</button>
              <button className="btn btn-ghost" onClick={() => navigate('/login')}>Login</button>
            </div>
            <div className="hero-meta">
              <div className="hero-pill">Safe payments</div>
              <div className="hero-pill">Unlimited plans</div>
              <div className="hero-pill">Instant OTP</div>
            </div>
          </div>

          <div className="hero-panel">
            <div className="hero-visual">
              <img src={heroImage} alt="OmniCharge app preview" className="hero-image" />
              <div className="hero-float-card hero-float-left">
                <strong>Instant Recharge</strong>
                <p>Fast, secure & reliable payments.</p>
              </div>
              <div className="hero-float-card hero-float-right">
                <strong>Secure Payments</strong>
                <p>Bank-level security for every transaction.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page features-section">
        <div className="section-header">
          <span className="eyebrow">Trusted by users</span>
          <h2>Everything you need to manage mobile recharges professionally.</h2>
        </div>
        <div className="grid grid-3 feature-grid">
          {features.map((f) => (
            <article className="card feature-card" key={f.title}>
              <div className="feature-icon-wrapper" style={{ color: 'var(--primary)', marginBottom: '1.5rem' }}>
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
              <div className="feature-footer" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 700 }}>
                <Check size={16} />
                <span>Included</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page" id="landing-auth-cta">
        <div className="auth-cta">
          <div>
            <span className="eyebrow">Create an account</span>
            <h2>Simple onboarding for every user.</h2>
            <p>Get started quickly with secure sign-up, then manage recharges and payments in one elegant workspace.</p>
          </div>
          <div className="auth-cta-actions">
            <button className="btn btn-primary" onClick={() => navigate('/register')}>Sign Up</button>
            <button className="btn btn-ghost" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
        {showLoginCta && (
          <div className="auth-prompt-card">
            <h3>Already registered?</h3>
            <p>If you already have an account, you can login directly from here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>Go to Login</button>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
