import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Mail, UserCircle, CheckCircle2, Shield, 
  Calendar, Lock, Bell, Eye, Save, RefreshCw, Camera, Upload, Coins
} from 'lucide-react';
import { API_BASE } from '../../services/api';

const AVATAR_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', 
  '#06b6d4', '#ef4444', '#84cc16', '#6366f1', '#14b8a6'
];

const AVATAR_EMOJIS = ['😊', '😎', '🤓', '😇', '🌟', '🎓', '📚', '💡', '🚀', '🎯'];

export function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const fileInputRef = useRef(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [avatar, setAvatar] = useState(() => localStorage.getItem('user_avatar') || 'emoji');
  const [avatarColor, setAvatarColor] = useState(() => localStorage.getItem('user_avatar_color') || AVATAR_COLORS[0]);
  const [avatarEmoji, setAvatarEmoji] = useState(() => localStorage.getItem('user_avatar_emoji') || AVATAR_EMOJIS[0]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    fetch('http://localhost:8080/api/user/profile.php', {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'X-Test-User': `${userData.id}:${userData.role}`
      }
    })
    .then(res => res.json())
    .then(data => {
      const userData = data?.data || data;
      if (userData) {
        setUser(userData);
        setName(userData.username || userData.name || '');
        setEmail(userData.email || '');
        setRole(userData.role || 'Student');
      }
    })
    .catch(err => console.error('Failed to load profile:', err))
    .finally(() => setLoading(false));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setUser({ ...user, first_name: name.split(' ')[0], last_name: name.split(' ').slice(1).join(' '), email, role });
      localStorage.setItem('user_avatar', avatar);
      localStorage.setItem('user_avatar_color', avatarColor);
      localStorage.setItem('user_avatar_emoji', avatarEmoji);
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  const handleAvatarSelect = (type) => {
    setAvatar(type);
    localStorage.setItem('user_avatar', type);
    if (type === 'image') {
      fileInputRef.current?.click();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatar(event.target.result);
        localStorage.setItem('user_avatar', event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderAvatar = () => {
    const size = '80px';
    const fontSize = '2.5rem';
    if (avatar.startsWith('data:image') || avatar.startsWith('http')) {
      return <img src={avatar} alt="Profile" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />;
    }
    return (
      <div style={{ 
        width: size, height: size, borderRadius: '50%', 
        background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: fontSize
      }}>
        {avatarEmoji}
      </div>
    );
  };

  const fullName = user ? (user.username || user.name || `${user.first_name} ${user.last_name}`) : '';
  const hasChanges = name !== fullName || email !== user?.email || role !== user?.role;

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

  if (loading) return <div style={{color:'white',textAlign:'center',padding:'50px'}}>Loading...</div>;
  if (!user) return <div style={{color:'white',textAlign:'center',padding:'50px'}}>Failed to load user profile.</div>;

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
              <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)} disabled>
                <option value="student">Student</option>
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
                <button type="button" style={styles.btnOutline} onClick={() => { setName(user.username || user.name || `${user.first_name} ${user.last_name}`); setEmail(user.email || ''); setRole(user.role || 'Student'); }}>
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

          <div style={{ ...styles.card, borderColor: '#ef4444' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#ef4444' }}>
              Danger Zone
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '16px' }}>
              Once you delete your account, there is no going back. All your uploads and transaction history will be permanently deleted.
            </p>
            <button 
              type="button"
              onClick={async () => {
                const confirmDelete = window.confirm('Are you sure you want to delete your account? This action cannot be undone.');
                if (confirmDelete) {
                  const password = prompt('Please enter your password to confirm account deletion:');
                  if (password) {
                    const token = localStorage.getItem('token');
                    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                    try {
                      const res = await fetch(API_BASE + '/api/user/delete-account.php', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`,
                          'X-Test-User': `${currentUser.id}:${currentUser.role}`
                        },
                        body: JSON.stringify({ password })
                      });
                      const data = await res.json();
                      if (data.success) {
                        alert('Your account has been deleted.');
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        window.location.href = '/login';
                      } else {
                        alert(data.message || 'Failed to delete account.');
                      }
                    } catch (err) {
                      alert('An error occurred.');
                    }
                  }
                }
              }}
              style={{
                padding: '12px 24px',
                borderRadius: '10px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Delete My Account
            </button>
          </div>


        </div>

        {/* Sidebar Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ ...styles.card, textAlign: 'center' }}>
            <div style={{ position: 'relative', width: '80px', margin: '0 auto 16px' }}>
              {renderAvatar()}
              <button 
                type="button"
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: '28px', height: '28px', borderRadius: '50%',
                  backgroundColor: '#2563eb', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Camera size={14} color="white" />
              </button>
            </div>

            {showAvatarPicker && (
              <div 
                style={{
                  position: 'absolute', left: '50%', transform: 'translateX(-50%)',
                  backgroundColor: '#1e293b', border: '1px solid #334155',
                  borderRadius: '16px', padding: '16px', width: '280px',
                  zIndex: 100, boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' }}>Choose Type</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleAvatarSelect('emoji')} style={{ ...styles.btnOutline, flex: 1, backgroundColor: avatar === 'emoji' ? '#2563eb' : '' }}>Emoji</button>
                    <button onClick={() => handleAvatarSelect('color')} style={{ ...styles.btnOutline, flex: 1, backgroundColor: avatar === 'color' ? '#2563eb' : '' }}>Color</button>
                    <button onClick={() => { handleAvatarSelect('image'); fileInputRef.current?.click(); }} style={{ ...styles.btnOutline, flex: 1, backgroundColor: avatar.startsWith('data') ? '#2563eb' : '' }}>Image</button>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </div>

                {avatar === 'emoji' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                    {AVATAR_EMOJIS.map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => { setAvatarEmoji(emoji); localStorage.setItem('user_avatar_emoji', emoji); }}
                        style={{
                          fontSize: '1.5rem', padding: '8px', borderRadius: '8px',
                          border: avatarEmoji === emoji ? '2px solid #2563eb' : '1px solid #334155',
                          backgroundColor: '#0f172a', cursor: 'pointer'
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {avatar === 'color' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                    {AVATAR_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => { setAvatarColor(color); localStorage.setItem('user_avatar_color', color); }}
                        style={{
                          width: '40px', height: '40px', borderRadius: '50%',
                          backgroundColor: color, border: avatarColor === color ? '3px solid white' : '2px solid transparent',
                          cursor: 'pointer'
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            <h3 style={{ margin: '0 0 4px 0' }}>{user.username || user.name || `${user.first_name} ${user.last_name}`}</h3>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '20px' }}>{user.email}</div>
            
            <div style={{ textAlign: 'left', borderTop: '1px solid #334155', paddingTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <Calendar size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.9rem' }}>Joined {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserCircle size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>{user.role === 'student' ? 'Free' : user.role} Tier</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px' }}>
                <Coins size={16} color="#f59e0b" />
                <span style={{ fontSize: '0.9rem' }}>EduBucks Balance: {user.edubucks_balance ?? 0}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px' }}>
                <Shield size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.9rem' }}>ID: {user.student_id}</span>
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