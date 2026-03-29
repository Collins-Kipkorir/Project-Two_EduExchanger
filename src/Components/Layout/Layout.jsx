import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Upload, Search, GraduationCap, 
  Wallet as WalletIcon, Settings as SettingsIcon, Coins 
} from 'lucide-react';

export function Layout() {
  const location = useLocation();
  
  // Temporary variable so the app doesn't crash
  const balance = 120; 

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/upload', label: 'Upload Resources', icon: Upload },
    { path: '/search', label: 'Search Resources', icon: Search },
    { path: '/tutoring', label: 'Request Tutoring', icon: GraduationCap },
    { path: '/wallet', label: 'Wallet', icon: WalletIcon },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f172a', color: 'white', fontFamily: 'sans-serif' }}>
      
      {/* Sidebar - Desktop */}
      <aside style={{ width: '260px', backgroundColor: '#1e293b', borderRight: '1px solid #334155', padding: '24px', position: 'sticky', top: 0, height: '100vh' }}>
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
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{balance}</span>
            <span style={{ fontSize: '0.75rem' }}>EB</span>
          </div>
        </div>

        {/* Navigation */}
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
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '40px', overflowY: 'auto',color: 'white' }}>
        <Outlet /> {/* This is where your Dashboard.jsx will appear! */}
      </main>
    </div>
  );
}