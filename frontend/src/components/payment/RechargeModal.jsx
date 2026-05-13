import { useNavigate } from 'react-router-dom';

const RechargeModal = ({ plan, onClose }) => {
  const navigate = useNavigate();

  if (!plan) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Recharge plan</h2>
        <p>{plan.planName}</p>
        <div className="actions">
          <button className="btn" onClick={() => navigate(`/recharge/${plan.id}`, { state: { plan } })}>Continue</button>
          <button className="btn btn-muted" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default RechargeModal;
