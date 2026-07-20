import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user', // Defaults to user, but user can change it for testing
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLoginView ? 'login' : 'register';
    const payload = isLoginView
      ? { email: formData.email, password: formData.password }
      : formData;

    try {
      const response = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        onLoginSuccess(data);
        onClose();
        setFormData({ name: '', email: '', password: '', role: 'user' });
      } else {
        setError(data.message || 'Authentication failed. Please check credentials.');
      }
    } catch (error) {
      console.error(error);
      setError('Could not connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} id="auth-modal-overlay">
      <div className="modal-content" onClick={(e) => e.stopPropagation()} id="auth-modal-container">
        <div className="modal-header">
          <h2>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
          <button id="auth-close-btn" className="btn btn-outline" style={{ padding: '8px' }} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div
              id="auth-error-msg"
              style={{
                backgroundColor: 'var(--danger)',
                color: '#fff',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: 500,
                marginBottom: '16px',
                textAlign: 'center',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {!isLoginView && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-name">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    id="auth-name"
                    name="name"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    required={!isLoginView}
                  />
                  <UserIcon
                    size={18}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  id="auth-email"
                  name="email"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <Mail
                  size={18}
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  id="auth-password"
                  name="password"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
                <Lock
                  size={18}
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
              </div>
            </div>

            {!isLoginView && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-role">Register As</label>
                <select
                  id="auth-role"
                  name="role"
                  className="form-input"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="user">Regular Customer</option>
                  <option value="admin">Administrator (Demo)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              id="auth-submit-btn"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '12px' }}
              disabled={loading}
            >
              {loading ? 'Processing...' : isLoginView ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {isLoginView ? (
              <>
                Don't have an account?{' '}
                <button
                  id="auth-toggle-register"
                  className="btn btn-text"
                  style={{ color: 'var(--primary)', fontWeight: 600, padding: 0 }}
                  onClick={() => { setError(''); setIsLoginView(false); }}
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  id="auth-toggle-login"
                  className="btn btn-text"
                  style={{ color: 'var(--primary)', fontWeight: 600, padding: 0 }}
                  onClick={() => { setError(''); setIsLoginView(true); }}
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
