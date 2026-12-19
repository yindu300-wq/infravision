import React, { useState } from 'react';
import {
  Building2,
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ForgotPasswordProps {
  onNavigate: (page: string) => void;
  onSetResetToken?: (token: string) => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate, onSetResetToken }) => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    resetToken?: string;
    devResetUrl?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);

    if (!email.trim()) {
      setError('Please provide your registered email address.');
      return;
    }

    setLoading(true);
    const result = await forgotPassword(email.trim().toLowerCase());
    setLoading(false);

    if (result.success) {
      setSuccessInfo({
        message: result.message || 'Password reset token generated successfully.',
        resetToken: result.resetToken,
        devResetUrl: result.devResetUrl,
      });
      if (result.resetToken && onSetResetToken) {
        onSetResetToken(result.resetToken);
      }
    } else {
      setError(result.message || 'Failed to locate registered officer account.');
    }
  };

  const handleProceedWithToken = () => {
    if (successInfo?.resetToken) {
      if (onSetResetToken) {
        onSetResetToken(successInfo.resetToken);
      }
      onNavigate(`reset-password?token=${successInfo.resetToken}`);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#f8faf9',
      fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      {/* Form Container */}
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
                  background: '#FFF4D6',
                  color: '#92400e',
                  border: '1px solid #fde68a',
                }}>
                  Security Recovery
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
                Reset Access Credentials
              </h2>
              <p style={{ fontSize: 13, color: '#65776c', margin: 0 }}>
                Enter your verified departmental email address. We will verify your identity and generate secure passkey reset instructions.
              </p>
            </div>

            {/* Error Message */}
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

            {/* Success Details & Token Banner */}
            {successInfo && (
              <div style={{
                padding: '16px',
                borderRadius: 10,
                background: '#E7F4E9',
                border: '1px solid #a7d7b1',
                marginBottom: 24,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1b6338', fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}>
                  <CheckCircle2 size={18} />
                  Reset Instructions Generated
                </div>
                <p style={{ fontSize: 12.5, color: '#2d5a3f', margin: '0 0 12px 0', lineHeight: 1.5 }}>
                  {successInfo.message}
                </p>

                {/* Development environment token quick-test helper */}
                {successInfo.resetToken && (
                  <div style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    padding: '12px',
                    border: '1px solid #c2e2c8',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#2E8B57', textTransform: 'uppercase', marginBottom: 4 }}>
                      Verified Reset Security Token
                    </div>
                    <code style={{
                      display: 'block',
                      fontSize: 11.5,
                      padding: '6px 8px',
                      backgroundColor: '#f7faf8',
                      borderRadius: 4,
                      color: '#1a2621',
                      wordBreak: 'break-all',
                      marginBottom: 10,
                    }}>
                      {successInfo.resetToken}
                    </code>

                    <button
                      type="button"
                      onClick={handleProceedWithToken}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: '#2E8B57',
                        color: '#ffffff',
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      Proceed to Reset Password with Token
                      <ExternalLink size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {!successInfo && (
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 22 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Email Address
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      required
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        fontSize: 13.5,
                        borderRadius: 8,
                        border: '1px solid #d4ded8',
                        backgroundColor: '#ffffff',
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#1a2621',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 11.5, color: '#7a8c82', marginTop: 4, display: 'block' }}>
                    Enter the email associated with your account.
                  </span>
                </div>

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
                  {loading ? 'Verifying Department Record...' : (
                    <>
                      Generate Reset Link
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Back to Login */}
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
                Return to Officer Sign In
              </button>
            </div>
          </div>

          {/* Security Compliance */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, color: '#7a8c82', fontSize: 11.5 }}>
            <ShieldCheck size={15} color="#2E8B57" />
            <span>Cryptographically Signed Tokens &bull; Expire in 15 Minutes</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
