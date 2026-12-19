import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginProps {
  onNavigate: (page: string) => void;
}

const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both email address and password.');
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password, rememberMe);
    setLoading(false);

    if (!result.success) {
      setError(result.message || 'Authentication failed. Please verify your credentials.');
    }
  };


  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#f8faf9',
      fontFamily: "'Figtree', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      {/* Left Form Section */}
      <div style={{
        flex: '1 1 50%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 24px',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 460 }}>
          {/* Brand Header */}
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
                  Gov Portal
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
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a2621', margin: '0 0 6px 0' }}>
                Officer Sign In
              </h2>
              <p style={{ fontSize: 13, color: '#65776c', margin: 0 }}>
                Enter your credentials to access project intelligence.
              </p>
            </div>

            {/* Error Notification */}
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

            <form onSubmit={handleSubmit}>
              {/* Email Field */}
              <div style={{ marginBottom: 18 }}>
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
                      padding: '10px 14px 10px 40px',
                      fontSize: 13.5,
                      borderRadius: 8,
                      border: '1px solid #d4ded8',
                      backgroundColor: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#1a2621',
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2E8B57'}
                    onBlur={(e) => e.target.style.borderColor = '#d4ded8'}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 12.5, fontWeight: 600, color: '#2b3b32' }}>
                    Password / Passkey
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#2E8B57',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 40px 10px 40px',
                      fontSize: 13.5,
                      borderRadius: 8,
                      border: '1px solid #d4ded8',
                      backgroundColor: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#1a2621',
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2E8B57'}
                    onBlur={(e) => e.target.style.borderColor = '#d4ded8'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#88988e',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 22 }}>
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{
                    accentColor: '#2E8B57',
                    width: 16,
                    height: 16,
                    cursor: 'pointer',
                    borderRadius: 4,
                  }}
                />
                <label htmlFor="rememberMe" style={{ marginLeft: 8, fontSize: 13, color: '#4a5b51', cursor: 'pointer' }}>
                  Keep me securely authenticated for 30 days
                </label>
              </div>

              {/* Submit Button */}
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
                  transition: 'background-color 0.2s, transform 0.1s',
                  opacity: loading ? 0.8 : 1,
                }}
                onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#257448')}
                onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = '#2E8B57')}
              >
                {loading ? 'Authenticating Officer...' : (
                  <>
                    Sign In to Console
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

                </form>

            {/* Quick Role Portal Selection for Testing */}
            <div style={{ marginTop: 18, padding: '12px 14px', borderRadius: 10, background: '#f5f8f6', border: '1px solid #e1eae4' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#2b3b32', marginBottom: 8 }}>
                Authorized Role Portals (Click to fill credentials)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {[
                  { label: 'Admin (Read-Only)', email: 'admin@infravision.mp.gov.in', pass: 'SuperAdmin@1234' },
                  { label: 'Project Manager', email: 'rahul.saxena@mp.gov.in', pass: 'Admin@1234' },
                  { label: 'Monitoring Officer', email: 'monitor@infravision.mp.gov.in', pass: 'Monitor@1234' },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError(null);
                    }}
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #c9dbd0',
                      background: '#ffffff',
                      color: '#1e5b3a',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

                {/* Registration Prompt */}
            <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: '#65776c' }}>
              New Department Officer?{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2E8B57',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Register Account
              </button>
            </div>
          </div>

          {/* Security Compliance Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, color: '#7a8c82', fontSize: 11.5 }}>
            <ShieldCheck size={15} color="#2E8B57" />
            <span>Secured via SHA-256 JWT &bull; Gov NIC Standards Compliant</span>
          </div>
        </div>
      </div>

      {/* Right Visual Showcase Panel */}
      <div style={{
        flex: '1 1 50%',
        background: 'linear-gradient(145deg, #18442c 0%, #0d281a 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 48px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Subtle Background Pattern */}
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.08,
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }} />

        {/* Top Header Badge */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            padding: '6px 12px',
            borderRadius: 20,
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            fontSize: 12,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#4ade80' }} />
            Government of Madhya Pradesh &bull; Infrastructure Telemetry
          </div>
        </div>

        {/* Hero Narrative */}
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 520, margin: '40px 0' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: '#a3e635',
            fontSize: 12.5,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: 12,
          }}>
            <Sparkles size={14} />
            Next-Gen Predictive Governance
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.25, margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>
            Transforming Project Oversight with AI-Driven Early Warnings
          </h2>
          <p style={{ fontSize: 15, color: '#c2d6cc', lineHeight: 1.6, margin: 0 }}>
            Proactively detect budget variances, supply chain bottlenecks, and contractor delays across Madhya Pradesh's critical infrastructure pipeline.
          </p>

          {/* Key Metric Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 32 }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.07)',
              borderRadius: 12,
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(6px)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#86efac', marginBottom: 6 }}>
                <MapPin size={16} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>Coverage</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>55 Districts</div>
              <div style={{ fontSize: 11.5, color: '#a0b8ab' }}>Full MP Spatial GIS</div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.07)',
              borderRadius: 12,
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(6px)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fde047', marginBottom: 6 }}>
                <TrendingUp size={16} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>Tracked Outlay</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>₹2,450+ Cr</div>
              <div style={{ fontSize: 11.5, color: '#a0b8ab' }}>Active Project Portfolios</div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.07)',
              borderRadius: 12,
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(6px)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#93c5fd', marginBottom: 6 }}>
                <Layers size={16} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>Accuracy</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>94.2%</div>
              <div style={{ fontSize: 11.5, color: '#a0b8ab' }}>AI Risk Predictor</div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.07)',
              borderRadius: 12,
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(6px)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fca5a5', marginBottom: 6 }}>
                <CheckCircle2 size={16} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>Protocol</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>ISO 27001</div>
              <div style={{ fontSize: 11.5, color: '#a0b8ab' }}>State Security Directives</div>
            </div>
          </div>
        </div>

        {/* Bottom Testimonial/Status */}
        <div style={{
          position: 'relative',
          zIndex: 1,
          padding: '14px 18px',
          borderRadius: 10,
          background: 'rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 12,
          color: '#cbd5e1',
        }}>
          <div>Authorized State Secretariat System &bull; Version 2.4.0</div>
          <div style={{ color: '#4ade80', fontWeight: 600 }}>Active Node: Bhopal Central</div>
        </div>
      </div>
    </div>
  );
};

export default Login;
