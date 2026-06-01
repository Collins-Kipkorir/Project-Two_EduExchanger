import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Upload, Search, GraduationCap, 
  Wallet as WalletIcon, Settings as SettingsIcon, Coins, LogOut, Shield 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/api';
import { useState, useEffect } from 'react';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [sidebarBalance, setSidebarBalance] = useState(() => {
    const stored = localStorage.getItem('edubucks_balance');
    return stored ? parseInt(stored, 10) : 0;
  });
  
  const isAdmin = user?.role === 'admin';

  const avatar = localStorage.getItem('user_avatar') || 'emoji';
  const avatarColor = localStorage.getItem('user_avatar_color') || '#3b82f6';
  const avatarEmoji = localStorage.getItem('user_avatar_emoji') || '😊';

  const renderAvatar = () => {
    if (avatar.startsWith('data:image') || avatar.startsWith('http')) {
      return <img src={avatar} alt="Profile" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />;
    }
    return (
      <div style={{ 
        width: '40px', height: '40px', borderRadius: '50%', 
        background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.2rem'
      }}>
        {avatarEmoji}
      </div>
    );
  };

  useEffect(() => {
    const fetchBalance = () => {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      if (token) {
        fetch(API_BASE + '/api/wallet/balance.php', { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true'
          } 
        })
        .then(res => res.json())
        .then(data => {
          if (data?.data?.balance !== undefined) {
            setSidebarBalance(data.data.balance);
          }
        })
        .catch(err => console.error('Failed to fetch balance:', err));
      }
    };

    fetchBalance();

    const handleBalanceUpdate = () => fetchBalance();
    window.addEventListener('balanceUpdated', handleBalanceUpdate);

    return () => window.removeEventListener('balanceUpdated', handleBalanceUpdate);
  }, [user, location]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/upload', label: 'Upload Resources', icon: Upload },
    { path: '/search', label: 'Search Resources', icon: Search },
    { path: '/wallet', label: 'Wallet', icon: WalletIcon },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  if (isAdmin) {
    navItems.push({ path: '/admin', label: 'Admin Panel', icon: Shield });
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f172a', color: 'white', fontFamily: 'sans-serif' }}>
      
      {/* Sidebar - Desktop */}
      <aside style={{ width: '260px', backgroundColor: '#1e293b', borderRight: '1px solid #334155', position: 'fixed', top: 0, left: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <div style={{ backgroundColor: '#2563eb', padding: '8px', borderRadius: '8px' }}>
              <GraduationCap size={24} color="white" />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>EduXchanger</span>
          </div>

          {/* Balance Display */}
          <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '16px', background: 'linear-gradient(to right, #2563eb, #7c3aed)', color: 'white' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Your Balance</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <Coins size={20} />
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{sidebarBalance}</span>
              <span style={{ fontSize: '0.75rem' }}>EB</span>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px',
                    textDecoration: 'none', transition: '0.2s',
                    backgroundColor: isActive ? '#334155' : 'transparent',
                    color: isActive ? 'white' : '#94a3b8'
                  }}
                >
                  <Icon size={20} />
                  <span style={{ fontWeight: '500' }}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '12px', backgroundColor: '#0f172a', marginTop: '16px' }}>
            {renderAvatar()}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.first_name} {user?.last_name}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{user?.student_id}</div>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <div style={{ padding: '24px', flexShrink: 0 }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px',
              textDecoration: 'none', transition: '0.2s',
              backgroundColor: 'transparent', color: '#94a3b8', border: 'none', cursor: 'pointer',
              width: '100%', fontSize: '1rem', fontWeight: '500'
            }}
          >
            <LogOut size={20} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, marginLeft: '260px', padding: '40px', overflowY: 'auto', color: 'white' }}>
        <Outlet /> {/* This is where your Dashboard.jsx will appear! */}
      </main>
    </div>
  );
}