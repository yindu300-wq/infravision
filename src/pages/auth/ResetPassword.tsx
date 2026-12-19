import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ResetPasswordProps {
  token?: string;
  onNavigate: (page: string) => void;
}

const ResetPassword: React.FC<ResetPasswordProps> = ({ token: initialToken = '', onNavigate }) => {
  const { resetPassword } = useAuth();
  const [token, setToken] = useState<string>(initialToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Password criteria check
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };

  const strengthScore = Object.values(checks).filter(Boolean).length;
  const getStrengthColor = () => {
    if (strengthScore <= 2) return '#ef4444';
    if (strengthScore <= 4) return '#f59e0b';
    return '#10b981';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token.trim()) {
      setError('Password reset token is missing or invalid.');
      return;
    }

    if (strengthScore < 5) {
      setError('New password must satisfy all 5 sovereign security criteria.');
      return;
    }

    if (password !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    const result = await resetPassword(token.trim(), password);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        onNavigate('login');
      }, 3000);
    } else {
      setError(result.message || 'Invalid or expired password reset token.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#f8faf9',
      fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: 480 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #2E8B57 0%, #1e613b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 4px 12px rgba(46, 139, 87, 0.25)',
            }}>
              <Building2 size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1a2621', margin: 0, letterSpacing: '-0.3px' }}>
                  InfraVision AI
                </h1>
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '2px 8px',
                  borderRadius: 12,
                  background: '#E7F4E9',
                  color: '#2E8B57',
                  border: '1px solid #c2e2c8',
                }}>
                  Passkey Update
                </span>
              </div>
              <p style={{ fontSize: 12.5, color: '#65776c', margin: '2px 0 0 0' }}>
                State Infrastructure Monitoring & Predictive Intelligence
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: '36px 32px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.03)',
            border: '1px solid #e5ebe7',
          }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#E7F4E9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2E8B57',
                marginBottom: 16,
              }}>
                <KeyRound size={22} />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a2621', margin: '0 0 6px 0' }}>
                Set New Password
              </h2>
              <p style={{ fontSize: 13, color: '#65776c', margin: 0 }}>
                Establish a new high-security password to restore access to your officer dashboard.
              </p>
            </div>

            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 8,
                background: '#FCE8E6',
                border: '1px solid #f8c2bc',
                color: '#c53030',
                fontSize: 13,
                marginBottom: 20,
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            {success ? (
              <div style={{
                padding: '20px',
                borderRadius: 10,
                background: '#E7F4E9',
                border: '1px solid #a7d7b1',
                textAlign: 'center',
              }}>
                <CheckCircle2 size={36} color="#2E8B57" style={{ margin: '0 auto 12px auto' }} />
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#1b6338', margin: '0 0 6px 0' }}>
                  Password Reset Successfully!
                </h3>
                <p style={{ fontSize: 13, color: '#2d5a3f', margin: '0 0 16px 0' }}>
                  Your sovereign access credentials have been updated. Redirecting you to the sign-in console...
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: '#2E8B57',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Go to Sign In Now
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Token Input if not provided via URL */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Reset Verification Token *
                  </label>
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste 64-character token from reset email"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: 12.5,
                      fontFamily: 'monospace',
                      borderRadius: 8,
                      border: '1px solid #d4ded8',
                      backgroundColor: '#fbfcfb',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* New Password */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    New Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 36px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: '1px solid #d4ded8',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: '#88988e',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Confirm New Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 36px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: '1px solid #d4ded8',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: '#88988e',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Password Strength Checklist */}
                {password && (
                  <div style={{
                    padding: '12px',
                    borderRadius: 8,
                    backgroundColor: '#f7f9f7',
                    border: '1px solid #e2ede4',
                    marginBottom: 20,
                  }}>
                    <div style={{ height: 4, width: '100%', backgroundColor: '#e2ede4', borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
                      <div style={{
                        height: '100%',
                        width: `${(strengthScore / 5) * 100}%`,
                        backgroundColor: getStrengthColor(),
                        transition: 'width 0.3s',
                      }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px', fontSize: 11, color: '#65776c' }}>
                      <div style={{ color: checks.length ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Min 8 chars
                      </div>
                      <div style={{ color: checks.uppercase ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Uppercase
                      </div>
                      <div style={{ color: checks.lowercase ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Lowercase
                      </div>
                      <div style={{ color: checks.number ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Number
                      </div>
                      <div style={{ color: checks.special ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, gridColumn: 'span 2' }}>
                        <CheckCircle2 size={12} /> Special character (!@#$%^&*)
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '12px 18px',
                    borderRadius: 8,
                    border: 'none',
                    backgroundColor: '#2E8B57',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 2px 8px rgba(46, 139, 87, 0.3)',
                    transition: 'background-color 0.2s',
                    opacity: loading ? 0.8 : 1,
                  }}
                >
                  {loading ? 'Updating Credentials...' : (
                    <>
                      Save New Password
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#4a5b51',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ArrowLeft size={15} />
                Return to Sign In
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, color: '#7a8c82', fontSize: 11.5 }}>
            <ShieldCheck size={15} color="#2E8B57" />
            <span>Encrypted using bcrypt salt rounds = 12 &bull; Instant Session Revocation</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
