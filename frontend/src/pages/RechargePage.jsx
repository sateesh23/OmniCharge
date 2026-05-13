import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import OtpModal from '../components/payment/OtpModal';
import operatorService from '../services/operatorService';
import { initiatePayment, initiateRecharge, resetPaymentFlow, verifyOtp } from '../redux/slices/paymentSlice';
import { money, userIdOf, formatMobileWithCountryCode } from './pageUtils';
import { PLANS as mockPlans } from '../mockData';
import { 
  CreditCard, 
  Lock, 
  Wallet, 
  CheckCircle, 
  Shield, 
  Zap,
  Smartphone
} from 'lucide-react';

const METHODS = [
  { id: 'UPI', name: 'UPI', icon: <Smartphone size={20} /> },
  { id: 'CREDIT_CARD', name: 'Credit Card', icon: <CreditCard size={20} /> },
  { id: 'DEBIT_CARD', name: 'Debit Card', icon: <CreditCard size={20} /> },
  { id: 'WALLET', name: 'Wallets', icon: <Wallet size={20} /> },
];

const initialPaymentDetails = {
  upiId: '',
  cardNumber: '',
  cardName: '',
  cardExpiry: '',
  cardCvv: '',
  walletProvider: 'Paytm',
  walletMobile: '',
};

const RechargePage = () => {
  const { planId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const flow = useSelector((state) => state.payment);
  const [plan, setPlan] = useState(location.state?.plan || null);
  const [mobileNumber, setMobileNumber] = useState(user?.mobileNumber || '');
  const cleanMobileNumber = mobileNumber.replace(/\D/g, '').slice(0, 10);
  
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentDetails, setPaymentDetails] = useState(initialPaymentDetails);
  const [detailError, setDetailError] = useState('');
  const success = flow.otpStatus === 'succeeded';
  const showOtpModal = flow.paymentStatus === 'succeeded' && flow.otpStatus !== 'succeeded' && !success;

  const paymentDetailsSummary = useMemo(() => {
    if (paymentMethod === 'UPI') return `UPI: ${paymentDetails.upiId}`;
    if (paymentMethod === 'WALLET') return `${paymentDetails.walletProvider}: ${paymentDetails.walletMobile}`;
    const digits = paymentDetails.cardNumber.replace(/\D/g, '');
    return `${paymentMethod.replace('_', ' ')}: **** ${digits.slice(-4)}`;
  }, [paymentDetails, paymentMethod]);

  useEffect(() => {
    dispatch(resetPaymentFlow());
    if (!plan && planId) {
      const mockPlan = mockPlans.find(p => p.id === Number(planId));
      if (mockPlan) {
        setPlan(mockPlan);
      } else {
        operatorService.planById(planId).then(setPlan).catch(() => setPlan(null));
      }
    }
  }, [dispatch, plan, planId]);

  useEffect(() => {
    if (flow.rechargeStatus === 'succeeded' && flow.recharge && flow.paymentStatus === 'idle') {
      dispatch(initiatePayment({
        userId: userIdOf(user),
        rechargeId: flow.recharge.id || flow.recharge.rechargeId,
        amount: flow.recharge.amount || plan?.price,
        mobileNumber: cleanMobileNumber,
        email: user?.email,
        paymentMethod,
        paymentDetails: paymentDetailsSummary,
      }));
    }
  }, [dispatch, flow.rechargeStatus, flow.recharge, flow.paymentStatus, user, plan, cleanMobileNumber, paymentMethod, paymentDetailsSummary]);

  const submit = (event) => {
    event.preventDefault();
    if (cleanMobileNumber.length !== 10) return;
    dispatch(initiateRecharge({
      userId: userIdOf(user),
      mobileNumber: cleanMobileNumber,
      planId: Number(plan.id || planId),
      paymentMethod,
    }));
  };

  if (!plan) {
    return (
      <div className="recharge-page recharge-empty-state">
        <div className="card empty-card">
          <div className="empty-icon" style={{ color: 'var(--primary)' }}>
            <Zap size={48} fill="currentColor" />
          </div>
          <h2>No recharge initiated yet</h2>
          <p className="desc">
            You haven’t selected a recharge plan yet. Pick a plan from Browse Plans or start a new recharge to continue.
          </p>
          <div className="empty-actions">
            <button className="btn btn-primary" onClick={() => navigate('/browse-plans')}>Browse Plans</button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="recharge-page">
      <header className="recharge-header">
        <span className="subtitle">Checkout</span>
        <h1>{success ? 'Recharge Successful' : 'Complete Payment'}</h1>
        <p className="desc">{plan.operatorName} • {plan.name}</p>
      </header>

      {success ? (
        <div className="card checkout-success">
          <div className="success-icon" style={{ color: 'var(--success)' }}>
            <CheckCircle size={48} />
          </div>
          <h2>Payment Successful</h2>
          <p className="desc success-text">
            The recharge for <strong>{formatMobileWithCountryCode(cleanMobileNumber)}</strong> has been processed successfully.
          </p>
          <div className="success-actions">
            <button className="btn btn-primary btn-small" onClick={() => navigate('/history')}>View Activity</button>
            <button className="btn btn-secondary btn-small" onClick={() => navigate('/dashboard')}>Return Home</button>
          </div>

        </div>
      ) : (
        <div className="checkout-grid">
          <form className="card checkout-form" onSubmit={submit}>
            <div className="form-group">
              <label>MOBILE NUMBER</label>
              <input 
                type="text" 
                className="input input-lg" 
                value={mobileNumber} 
                onChange={(e) => setMobileNumber(e.target.value)} 
                placeholder="Enter 10-digit number"
                required 
              />
            </div>

            <div className="form-group">
              <label>PAYMENT METHOD</label>
              <div className="payment-method-grid">
                {METHODS.map(m => (
                  <button
                    type="button"
                    key={m.id}
                    className={`payment-method-item ${paymentMethod === m.id ? 'active' : ''}`}
                    onClick={() => setPaymentMethod(m.id)}
                  >
                    <span className="icon">{m.icon}</span>
                    <span className="label">{m.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'UPI' && (
              <div className="form-group">
                <label>UPI ID</label>
                <input 
                  type="text" 
                  className="input input-lg"
                  value={paymentDetails.upiId} 
                  onChange={(e) => setPaymentDetails({...paymentDetails, upiId: e.target.value})} 
                  placeholder="username@bank"
                  required 
                />
              </div>
            )}

            {(paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') && (
              <>
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    className="input input-lg"
                    value={paymentDetails.cardNumber}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, cardNumber: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                    placeholder="1234 5678 9012 3456"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input
                    type="text"
                    className="input input-lg"
                    value={paymentDetails.cardName}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, cardName: e.target.value })}
                    placeholder="Name on card"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry</label>
                    <input
                      type="text"
                      className="input input-lg"
                      value={paymentDetails.cardExpiry}
                      onChange={(e) => setPaymentDetails({ ...paymentDetails, cardExpiry: e.target.value })}
                      placeholder="MM/YY"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input
                      type="password"
                      className="input input-lg"
                      value={paymentDetails.cardCvv}
                      onChange={(e) => setPaymentDetails({ ...paymentDetails, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="123"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {paymentMethod === 'WALLET' && (
              <>
                <div className="form-group">
                  <label>Wallet Provider</label>
                  <select
                    className="input input-lg"
                    value={paymentDetails.walletProvider}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, walletProvider: e.target.value })}
                  >
                    <option>Paytm</option>
                    <option>PhonePe</option>
                    <option>Google Pay</option>
                    <option>Amazon Pay</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Wallet Mobile</label>
                  <input
                    type="text"
                    className="input input-lg"
                    value={paymentDetails.walletMobile}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, walletMobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="Wallet mobile number"
                    required
                  />
                </div>
              </>
            )}

            <button 
              className="btn btn-primary btn-full btn-large" 
              disabled={cleanMobileNumber.length !== 10 || flow.rechargeStatus === 'loading'}
            >
              {flow.rechargeStatus === 'loading' ? 'Processing...' : `Securely Pay ${money(plan.price)}`}
            </button>
          </form>

          <aside className="card order-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Plan Price</span>
              <span>{money(plan.price)}</span>
            </div>
            <div className="summary-row">
              <span>Convenience Fee</span>
              <span className="text-success">FREE</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total Amount</span>
              <span>{money(plan.price)}</span>
            </div>

            <div className="secure-note">
              <span style={{ color: 'var(--success)' }}>
                <Shield size={20} />
              </span>
              <p>Payments are encrypted and secured via SSL.</p>
            </div>
          </aside>
        </div>
      )}

      {showOtpModal && (
        <OtpModal
          open={showOtpModal}
          paymentId={flow.paymentOtp?.paymentId || flow.paymentOtp?.id}
          otpSentTo={flow.paymentOtp?.otpSentTo}
          otpMessage={flow.paymentOtp?.message}
          loading={flow.otpStatus === 'loading'}
          error={flow.error}
          onVerify={(body) => dispatch(verifyOtp(body))}
          onClose={() => dispatch(resetPaymentFlow())}
        />
      )}
    </div>
  );
};

export default RechargePage;
