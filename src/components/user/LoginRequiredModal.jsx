import { useNavigate } from 'react-router-dom';

const LoginRequiredModal = ({ show, message, onClose }) => {
  const navigate = useNavigate();

  if (!show) return null;

  return (
    <div className="login-modal-overlay" onClick={onClose}>
      <div className="login-modal-card" onClick={e => e.stopPropagation()}>
        {/* Lock icon */}
        <div className="lock-icon">🔒</div>

        <h3>Login Required</h3>
        <p>{message}</p>

        <div className="modal-buttons">
          <button
            className="btn-login"
            onClick={() => navigate('/login')}
          >
            Login
          </button>
          <button
            className="btn-register"
            onClick={() => navigate('/register')}
          >
            Create Account
          </button>
        </div>

        <p className="modal-close" onClick={onClose}>
          Maybe later
        </p>
      </div>
    </div>
  );
};

export default LoginRequiredModal;
