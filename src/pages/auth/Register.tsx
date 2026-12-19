import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  User,
  Phone,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface RegisterProps {
  onNavigate: (page: string) => void;
}

const DEPARTMENTS = [
  'Madhya Pradesh Road Development Corporation (MPRDC)',
  'Public Works Department (PWD MP)',
  'Madhya Pradesh Metro Rail Corporation Limited (MPMRCL)',
  'State Water Resources Department (WRD MP)',
  'Madhya Pradesh Rural Road Development Authority (MPRRDA)',
  'Urban Administration & Development Department (UADD)',
  'Madhya Pradesh Power Transmission Company (MPPTCL)',
];

const Register: React.FC<RegisterProps> = ({ onNavigate }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    organization: DEPARTMENTS[0],
    designation: '',
    role: 'monitoring_officer' as 'monitoring_officer' | 'project_manager',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Password criteria verification
  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(formData.password),
  };

  const strengthScore = Object.values(passwordChecks).filter(Boolean).length;
  const getStrengthColor = () => {
    if (strengthScore <= 2) return '#ef4444';
    if (strengthScore <= 4) return '#f59e0b';
    return '#10b981';
  };
  const getStrengthLabel = () => {
    if (strengthScore === 0) return 'None';
    if (strengthScore <= 2) return 'Weak';
    if (strengthScore <= 4) return 'Good';
    return 'Strong (Meets Sovereign Spec)';
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errs.name = 'Full name must be at least 3 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = formData.mobile.replace(/\D/g, '').slice(-10);
    if (!phoneRegex.test(cleanPhone)) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (!formData.designation.trim()) {
      errs.designation = 'Official designation is required.';
    }

    if (strengthScore < 5) {
      errs.password = 'Password must meet all 5 security requirements below.';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validate()) {
      return;
    }

    setLoading(true);
    const result = await register({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      mobile: formData.mobile.trim(),
      organization: formData.organization,
      designation: formData.designation.trim(),
      role: formData.role,
      password: formData.password,
    });
    setLoading(false);

    if (!result.success) {
      setError(result.message || 'Registration failed. Please check your details.');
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
        flex: '1 1 55%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 24px',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 540 }}>
          {/* Brand Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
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
                  Official Onboarding
                </span>
              </div>
              <p style={{ fontSize: 12.5, color: '#65776c', margin: '2px 0 0 0' }}>
                Department Officer Registration & Access Provisioning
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
                Register Account
              </h2>
              <p style={{ fontSize: 13, color: '#65776c', margin: 0 }}>
                Standard departmental access will be provisioned. Administrative role assignment is strictly managed by department secretariats.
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
              {/* Full Name & Mobile Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Full Name *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Er. Rajesh Sharma"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: `1px solid ${fieldErrors.name ? '#e53e3e' : '#d4ded8'}`,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  {fieldErrors.name && <span style={{ fontSize: 11, color: '#e53e3e', marginTop: 4, display: 'block' }}>{fieldErrors.name}</span>}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Mobile Number *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      placeholder="+91 98765 43210"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: `1px solid ${fieldErrors.mobile ? '#e53e3e' : '#d4ded8'}`,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  {fieldErrors.mobile && <span style={{ fontSize: 11, color: '#e53e3e', marginTop: 4, display: 'block' }}>{fieldErrors.mobile}</span>}
                </div>
              </div>

              {/* Official Email */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                  Email Address *
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@gmail.com"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 36px',
                      fontSize: 13,
                      borderRadius: 8,
                      border: `1px solid ${fieldErrors.email ? '#e53e3e' : '#d4ded8'}`,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                {fieldErrors.email && <span style={{ fontSize: 11, color: '#e53e3e', marginTop: 4, display: 'block' }}>{fieldErrors.email}</span>}
              </div>

              {/* Department Organization */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                  Department / Corporation *
                </label>
                <select
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: 13,
                    borderRadius: 8,
                    border: '1px solid #d4ded8',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box',
                    color: '#1a2621',
                  }}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Designation & Role Badge */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Designation *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Briefcase size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type="text"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      placeholder="Executive Engineer"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: `1px solid ${fieldErrors.designation ? '#e53e3e' : '#d4ded8'}`,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  {fieldErrors.designation && <span style={{ fontSize: 11, color: '#e53e3e', marginTop: 4, display: 'block' }}>{fieldErrors.designation}</span>}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Operational Role *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'monitoring_officer' | 'project_manager' })}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: 12.5,
                      borderRadius: 8,
                      border: '1px solid #d4ded8',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      boxSizing: 'border-box',
                      color: '#1a2621',
                      fontWeight: 600,
                    }}
                  >
                    <option value="monitoring_officer">Project Monitoring Officer</option>
                    <option value="project_manager">Project Manager</option>
                  </select>
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Create Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••••••"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 36px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: `1px solid ${fieldErrors.password ? '#e53e3e' : '#d4ded8'}`,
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

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2b3b32', marginBottom: 6 }}>
                    Confirm Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#88988e' }} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder="••••••••••••"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 36px 10px 36px',
                        fontSize: 13,
                        borderRadius: 8,
                        border: `1px solid ${fieldErrors.confirmPassword ? '#e53e3e' : '#d4ded8'}`,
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
              </div>

              {/* Password Strength Meter */}
              {formData.password && (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 8,
                  backgroundColor: '#f7f9f7',
                  border: '1px solid #e2ede4',
                  marginBottom: 18,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: '#4a5b51' }}>Password Strength:</span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: getStrengthColor() }}>
                      {getStrengthLabel()}
                    </span>
                  </div>
                  <div style={{ height: 4, width: '100%', backgroundColor: '#e2ede4', borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
                    <div style={{
                      height: '100%',
                      width: `${(strengthScore / 5) * 100}%`,
                      backgroundColor: getStrengthColor(),
                      transition: 'width 0.3s, background-color 0.3s',
                    }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', fontSize: 11, color: '#65776c' }}>
                    <div style={{ color: passwordChecks.length ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Min 8 characters
                    </div>
                    <div style={{ color: passwordChecks.uppercase ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Uppercase letter (A-Z)
                    </div>
                    <div style={{ color: passwordChecks.lowercase ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Lowercase letter (a-z)
                    </div>
                    <div style={{ color: passwordChecks.number ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Number digit (0-9)
                    </div>
                    <div style={{ color: passwordChecks.special ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, gridColumn: 'span 2' }}>
                      <CheckCircle2 size={12} /> Special character (!@#$%^&*)
                    </div>
                  </div>
                </div>
              )}

              {/* Security Rule Notice */}
              <div style={{
                display: 'flex',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 8,
                backgroundColor: '#EAF2FB',
                border: '1px solid #b8d8f5',
                color: '#1e40af',
                fontSize: 11.5,
                marginBottom: 20,
              }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  <strong>Security Rule:</strong> Self-escalation to Administrator is disallowed. Accounts are authenticated as <em>Department Officer</em>. Elevated privileges require Secretariat clearance.
                </span>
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
                  transition: 'background-color 0.2s',
                  opacity: loading ? 0.8 : 1,
                }}
                onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#257448')}
                onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = '#2E8B57')}
              >
                {loading ? 'Creating Account...' : (
                  <>
                    Complete Registration
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Login Prompt */}
            <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: '#65776c' }}>
              Already registered in the directory?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2E8B57',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Sign In to Console
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Information Showcase Panel */}
      <div style={{
        flex: '1 1 45%',
        background: 'linear-gradient(145deg, #18442c 0%, #0d281a 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 48px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.08,
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 20,
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            fontSize: 12,
            fontWeight: 600,
          }}>
            <ShieldCheck size={14} color="#4ade80" />
            Verified Officer Onboarding
          </div>

          <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.3, margin: '24px 0 16px 0' }}>
            Empowering Field Engineers & Project Directors
          </h2>
          <p style={{ fontSize: 14, color: '#c2d6cc', lineHeight: 1.6, margin: 0 }}>
            Join over 120+ active engineers across Madhya Pradesh monitoring state highways, metro corridors, smart city grids, and irrigation networks in real-time.
          </p>

          <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <CheckCircle2 size={18} color="#86efac" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Single Pane Project Health</div>
                <div style={{ fontSize: 12, color: '#a0b8ab' }}>Monitor physical completion, financial variance, and contractor KPIs.</div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <CheckCircle2 size={18} color="#86efac" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Automated Delay Warning System</div>
                <div style={{ fontSize: 12, color: '#a0b8ab' }}>Receive proactive alerts on resource shortages and weather disruptions.</div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <CheckCircle2 size={18} color="#86efac" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>GIS Spatial Analytics</div>
                <div style={{ fontSize: 12, color: '#a0b8ab' }}>Interactive geo-intelligence across all 55 administrative districts.</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          position: 'relative',
          zIndex: 1,
          fontSize: 12,
          color: '#cbd5e1',
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          paddingTop: 16,
        }}>
          Madhya Pradesh State Data Center &bull; NIC Secured Infrastructure
        </div>
      </div>
    </div>
  );
};

export default Register;
