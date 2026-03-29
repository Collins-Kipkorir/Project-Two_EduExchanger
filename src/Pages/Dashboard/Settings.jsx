import React, { useState } from 'react';
import { 
  User, Mail, UserCircle, CheckCircle2, Shield, 
  Calendar, Lock, Bell, Eye, Save, RefreshCw 
} from 'lucide-react';

export function Settings() {
  // Mock user data
  const [user, setUser] = useState({
    name: 'Collins Kipkorir',
    email: 'collins@strathmore.edu',
    role: 'student',
    joinDate: 'Jan 2026'
  });

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setUser({ ...user, name, email, role });
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  const hasChanges = name !== user.name || email !== user.email || role !== user.role;

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    subText: { color: '#94a3b8', marginTop: '10px', marginBottom: '32px' },
    card: {
      backgroundColor: '#1e293b',
      padding: '24px',
      borderRadius: '24px',
      border: '1px solid #334155',
      marginBottom: '24px'
    },
    label: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#cbd5e1', fontSize: '0.9rem' },
    input: {
      width: '100%',
      padding: '12px',
      borderRadius: '12px',
      backgroundColor: '#0f172a',
      border: '1px solid #334155',
      color: 'white',
      marginBottom: '20px',
      outline: 'none',
      boxSizing: 'border-box'
    },
    btnPrimary: {
      backgroundColor: '#2563eb',
      color: 'white',
      padding: '12px 24px',
      borderRadius: '12px',
      border: 'none',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      opacity: hasChanges ? 1 : 0.5
    },
    btnOutline: {
      backgroundColor: 'transparent',
      color: '#94a3b8',
      padding: '10px 18px',
      borderRadius: '10px',
      border: '1px solid #334155',
      cursor: 'pointer',
      fontSize: '0.85rem'
    },
    profileCircle: {
      width: '80px', height: '80px', 
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      borderRadius: '50%', display: 'flex', alignItems: 'center', 
      justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', margin: '0 auto 16px'
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.headerText}>Settings</h1>
      <p style={styles.subText}>Manage your account details and community preferences.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '32px' }}>
        
        {/* Main Content */}
        <div>
          <div style={styles.card}>
            <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Account Information</h3>
            <form onSubmit={handleSave}>
              <label style={styles.label}><User size={16} /> Full Name</label>
              <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />

              <label style={styles.label}><Mail size={16} /> Email Address</label>
              <input style={styles.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

              <label style={styles.label}><UserCircle size={16} /> Account Role</label>
              <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="tutor">Tutor</option>
              </select>

              {saveSuccess && (
                <div style={{ padding: '12px', backgroundColor: '#05966920', border: '1px solid #059669', borderRadius: '12px', color: '#34d399', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={18} /> Settings updated successfully!
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" style={styles.btnPrimary} disabled={!hasChanges || saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" style={styles.btnOutline} onClick={() => { setName(user.name); setEmail(user.email); setRole(user.role); }}>
                  <RefreshCw size={14} /> Reset
                </button>
              </div>
            </form>
          </div>

          <div style={styles.card}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={20} color="#3b82f6" /> Security & Privacy
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#0f172a', borderRadius: '16px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontWeight: '600' }}>Password</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Last changed 3 months ago</div>
              </div>
              <button style={styles.btnOutline}>Change</button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#0f172a', borderRadius: '16px' }}>
              <div>
                <div style={{ fontWeight: '600' }}>Two-Factor Auth</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Secure your account with 2FA</div>
              </div>
              <button style={styles.btnOutline}>Enable</button>
            </div>
          </div>
        </div>

        {/* Sidebar Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ ...styles.card, textAlign: 'center' }}>
            <div style={styles.profileCircle}>
              {user.name.charAt(0)}
            </div>
            <h3 style={{ margin: '0 0 4px 0' }}>{user.name}</h3>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '20px' }}>{user.email}</div>
            
            <div style={{ textAlign: 'left', borderTop: '1px solid #334155', paddingTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <Calendar size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.9rem' }}>Joined {user.joinDate}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserCircle size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>{user.role} Account</span>
              </div>
            </div>
          </div>

          <div style={{ ...styles.card, background: 'linear-gradient(to bottom right, #1e293b, #0f172a)' }}>
            <h4 style={{ margin: '0 0 10px 0' }}>Support</h4>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.5', marginBottom: '16px' }}>
              Need help with your account or EduBucks?
            </p>
            <button style={{ ...styles.btnOutline, width: '100%', marginBottom: '8px' }}>Contact Support</button>
            <button style={{ ...styles.btnOutline, width: '100%' }}>View FAQ</button>
          </div>
        </div>

      </div>
    </div>
  );
}