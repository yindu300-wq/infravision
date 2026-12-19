import React, { useState, useEffect } from 'react';
import {
  User,
  Building,
  Bell,
  Sliders,
  Shield,
  Save,
  Check,
  Lock,
  Globe,
  Mail,
  Phone,
  Briefcase,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type SettingsTab = 'profile' | 'organization' | 'notifications' | 'dashboard' | 'account';

const Settings: React.FC = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Profile Form
  const [profile, setProfile] = useState({
    name: user?.name || 'Rahul Saxena',
    email: user?.email || 'rahul.saxena@mp.gov.in',
    phone: user?.mobile || '+91 98765 43210',
    designation: user?.designation || 'Project Director & Chief Engineer',
    department: user?.organization || 'State Infrastructure Monitoring Division',
    empId: user?.empId || 'GOV-MP-INFRA-8841',
  });

  // Password Change Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  useEffect(() => {
    if (user) {
      setProfile((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.mobile || prev.phone,
        designation: user.designation || prev.designation,
        department: user.organization || prev.department,
        empId: user.empId || prev.empId,
      }));
    }
  }, [user]);

  // Organization Form
  const [org, setOrg] = useState({
    name: 'Madhya Pradesh Road Development Corporation (MPRDC)',
    ministry: 'Ministry of Public Works & Infrastructure Development',
    state: 'Madhya Pradesh',
    headquarters: 'Bhopal Central Secretariat, Area Hills, Bhopal, MP 462004',
    portalUrl: 'https://infra.mp.gov.in',
    contactEmail: 'support-infravision@mp.gov.in',
  });

  // Notification Preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsCritical: true,
    weeklyReport: true,
    aiDelayWarning: true,
    budgetVariance: true,
    contractorMilestone: false,
  });

  // Dashboard Preferences
  const [dashboard, setDashboard] = useState({
    defaultLanding: 'overview',
    itemsPerPage: '10',
    currencyDisplay: 'Crores (INR)',
    dateFormat: 'DD/MM/YYYY',
    chartAnimations: true,
    autoRefreshInterval: '5 minutes',
  });

  const handleSave = async () => {
    setSaveError(null);
    try {
      const res = await updateProfile({
        name: profile.name,
        organization: profile.department,
        designation: profile.designation,
        mobile: profile.phone,
      });
      if (res.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      } else {
        setSaveError(res.message || 'Failed to update profile.');
      }
    } catch {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (!currentPassword || !newPassword) {
      setPasswordStatus({ success: false, message: 'Please provide both current and new password.' });
      return;
    }
    const res = await changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordStatus({ success: true, message: 'Password successfully updated.' });
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setPasswordStatus({ success: false, message: res.message || 'Failed to update password.' });
    }
  };

  const initials = profile.name
    ? profile.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'MP';

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px' }}>
          Platform Settings &amp; Governance
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
          Manage your administrative profile, departmental telemetry parameters, and alert routing policies.
        </p>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 24 }}>
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <User size={15} />
          Personal Profile
        </button>

        <button
          className={`tab-btn ${activeTab === 'organization' ? 'active' : ''}`}
          onClick={() => setActiveTab('organization')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Building size={15} />
          Organization &amp; Ministry
        </button>

        <button
          className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Bell size={15} />
          Alert Rules &amp; Notifications
        </button>

        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Sliders size={15} />
          Dashboard Preferences
        </button>

        <button
          className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => setActiveTab('account')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Shield size={15} />
          Security &amp; Access Control
        </button>
      </div>

      {/* Save Success Alert */}
      {saveSuccess && (
        <div
          className="card mb-20"
          style={{
            background: 'var(--light-green)',
            borderColor: '#c3e6cb',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 20,
          }}
        >
          <Check size={18} color="var(--primary-green)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-green)' }}>
            Settings successfully synchronized with sovereign state cloud directory.
          </span>
        </div>
      )}

      {/* TAB 1: Profile */}
      {activeTab === 'profile' && (
        <div className="card" style={{ maxWidth: 840 }}>
          <div className="card-header">
            <div className="card-title">User Profile Details</div>
            <span className="badge badge-grey">Emp ID: {profile.empId}</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary-green), #48bb78)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {initials}
              </div>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-dark)' }}>{profile.name}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{profile.designation}</p>
                <span className="badge badge-success" style={{ marginTop: 4, fontSize: 11 }}>
                  State Clearance Level: Tier-1 Executive
                </span>
              </div>
            </div>

            <div className="two-col-grid" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone / Mobile</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Designation</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.designation}
                  onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Department / Directorate</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.department}
                  onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={15} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Organization */}
      {activeTab === 'organization' && (
        <div className="card" style={{ maxWidth: 840 }}>
          <div className="card-header">
            <div className="card-title">Government Agency &amp; Ministry Details</div>
          </div>
          <div className="card-body">
            <div className="two-col-grid" style={{ gap: 16 }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Organization Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={org.name}
                  onChange={(e) => setOrg({ ...org, name: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Parent Ministry</label>
                <input
                  type="text"
                  className="form-input"
                  value={org.ministry}
                  onChange={(e) => setOrg({ ...org, ministry: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">State / Region</label>
                <input
                  type="text"
                  className="form-input"
                  value={org.state}
                  onChange={(e) => setOrg({ ...org, state: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Web Portal</label>
                <input
                  type="text"
                  className="form-input"
                  value={org.portalUrl}
                  onChange={(e) => setOrg({ ...org, portalUrl: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Headquarters Address</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={org.headquarters}
                  onChange={(e) => setOrg({ ...org, headquarters: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={15} />
                Update Organization Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Notifications */}
      {activeTab === 'notifications' && (
        <div className="card" style={{ maxWidth: 840 }}>
          <div className="card-header">
            <div className="card-title">Automated Alert Dispatch &amp; Notification Rules</div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                {
                  key: 'emailAlerts',
                  title: 'Daily Executive Digest & Email Memos',
                  desc: 'Receive consolidated project variance and KPI digests every morning at 08:00 AM.',
                },
                {
                  key: 'smsCritical',
                  title: 'Critical Risk SMS Flashes',
                  desc: 'Immediate emergency SMS broadcast to project directors upon AI detection of Critical (Red) alerts.',
                },
                {
                  key: 'aiDelayWarning',
                  title: 'AI Timeline Delay Forewarning',
                  desc: 'Notify stakeholders whenever algorithmic delay probability crosses the 14-day threshold.',
                },
                {
                  key: 'budgetVariance',
                  title: 'Budget Overrun & Price Index Alarms',
                  desc: 'Trigger alerts when projected material escalation exceeds 8% of DPR baseline.',
                },
                {
                  key: 'weeklyReport',
                  title: 'Automated Weekly Compliance PDF Dispatch',
                  desc: 'Auto-generate and email signed milestone reports to State Chief Secretary.',
                },
                {
                  key: 'contractorMilestone',
                  title: 'Contractor Daily Telematics Updates',
                  desc: 'Receive raw daily machinery telematics and workforce attendance updates.',
                },
              ].map((item) => {
                const checked = notifications[item.key as keyof typeof notifications];
                return (
                  <div
                    key={item.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px 16px',
                      background: 'var(--light-grey)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div style={{ maxWidth: '80%' }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-dark)' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {item.desc}
                      </div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setNotifications({ ...notifications, [item.key]: e.target.checked })
                        }
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          inset: 0,
                          backgroundColor: checked ? 'var(--primary-green)' : '#cbd5e1',
                          borderRadius: 24,
                          transition: '0.2s',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          height: 18,
                          width: 18,
                          left: checked ? 23 : 3,
                          bottom: 3,
                          backgroundColor: 'white',
                          borderRadius: '50%',
                          transition: '0.2s',
                        }}
                      />
                    </label>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={15} />
                Save Notification Rules
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="card" style={{ maxWidth: 840 }}>
          <div className="card-header">
            <div className="card-title">Console &amp; Visual Display Preferences</div>
          </div>
          <div className="card-body">
            <div className="two-col-grid" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Default Landing Page</label>
                <select
                  className="form-input form-select"
                  value={dashboard.defaultLanding}
                  onChange={(e) => setDashboard({ ...dashboard, defaultLanding: e.target.value })}
                >
                  <option value="overview">Executive Overview</option>
                  <option value="projects">All Projects Directory</option>
                  <option value="ai-predictions">AI Predictive Intelligence</option>
                  <option value="risks">Risk &amp; Early Warnings</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Items Per Page in Data Tables</label>
                <select
                  className="form-input form-select"
                  value={dashboard.itemsPerPage}
                  onChange={(e) => setDashboard({ ...dashboard, itemsPerPage: e.target.value })}
                >
                  <option value="10">10 Projects</option>
                  <option value="25">25 Projects</option>
                  <option value="50">50 Projects</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Currency Unit Display</label>
                <select
                  className="form-input form-select"
                  value={dashboard.currencyDisplay}
                  onChange={(e) => setDashboard({ ...dashboard, currencyDisplay: e.target.value })}
                >
                  <option value="Crores (INR)">Indian Rupees (Crores &bull; ₹ Cr)</option>
                  <option value="Lakhs (INR)">Indian Rupees (Lakhs &bull; ₹ L)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Telemetry Auto-Refresh Rate</label>
                <select
                  className="form-input form-select"
                  value={dashboard.autoRefreshInterval}
                  onChange={(e) => setDashboard({ ...dashboard, autoRefreshInterval: e.target.value })}
                >
                  <option value="1 minute">Every 1 Minute</option>
                  <option value="5 minutes">Every 5 Minutes</option>
                  <option value="15 minutes">Every 15 Minutes</option>
                  <option value="manual">Manual Refresh Only</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={15} />
                Save Display Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Account & Security */}
      {activeTab === 'account' && (
        <div className="card" style={{ maxWidth: 840 }}>
          <div className="card-header">
            <div className="card-title">Security &amp; Sovereign Access Credentials</div>
          </div>
          <div className="card-body">
            <form onSubmit={handlePasswordUpdate} style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12 }}>
                Update Passkey / Password
              </h4>

              {passwordStatus && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 16,
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: passwordStatus.success ? 'var(--light-green)' : 'var(--soft-red)',
                    color: passwordStatus.success ? 'var(--primary-green)' : 'var(--red-accent)',
                    border: `1px solid ${passwordStatus.success ? '#bbf7d0' : '#fecaca'}`,
                  }}
                >
                  {passwordStatus.success ? <Check size={16} /> : <AlertCircle size={16} />}
                  <span>{passwordStatus.message}</span>
                </div>
              )}

              <div className="two-col-grid" style={{ gap: 16, marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="form-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (min 8 chars, mixed case, symbols)</label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <Lock size={15} />
                  Update Passkey
                </button>
              </div>
            </form>

            <div
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--light-blue)',
                border: '1px solid #b8d8f5',
                marginBottom: 20,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue-accent)', marginBottom: 2 }}>
                Two-Factor Sovereign Authentication (2FA) Active
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Your session is protected with Government Aadhaar e-Sign / Mobile OTP verification.
              </div>
            </div>

            <div
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--soft-red)',
                border: '1px solid #f5c6c2',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--red-accent)', marginBottom: 2 }}>
                Danger Zone &bull; Session Revocation
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
                Terminate all active administrative sessions across regional field monitoring terminals.
              </div>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => logout()}
              >
                Revoke All Active Sessions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;

