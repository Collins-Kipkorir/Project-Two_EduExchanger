import React, { useState, useEffect } from 'react';
import { Upload, Download, TrendingUp, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../../services/api';

export function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    balance: 0,
    uploads: 0,
    downloads: 0,
    requests: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const testHeader = { 'X-Test-User': `${userData.id}:${userData.role}` };
    const headers = { 
      'Authorization': `Bearer ${token}`,
      ...testHeader
    };
    
    // Get balance
    fetch(API_BASE + '/api/dashboard/stats.php', { headers })
    .then(res => res.json())
    .then(data => {
      console.log('Stats data:', data);
      if (data?.data?.edubucks_balance !== undefined) {
        setStats(prev => ({ ...prev, balance: data.data.edubucks_balance }));
        localStorage.setItem('edubucks_balance', data.data.edubucks_balance);
      }
    })
    .catch(err => console.error('Stats error:', err));
    
    // Get uploads
    fetch(API_BASE + '/api/resources/my-uploads.php', { headers })
    .then(res => res.json())
    .then(data => {
      console.log('Uploads data:', data);
      // API returns data as array directly
      const uploads = Array.isArray(data?.data) ? data.data : [];
      setStats(prev => ({ 
        ...prev, 
        uploads: uploads.length,
        downloads: uploads.reduce((sum, u) => sum + (u.downloads || 0), 0)
      }));
    })
    .catch(err => {
      console.error('Uploads error:', err);
      setStats(prev => ({ ...prev, uploads: 0, downloads: 0 }));
    });
    
    setLoading(false);
  }, []);

  if (loading) return <div style={{color:'white',textAlign:'center',padding:'50px'}}>Loading...</div>;
  if (error) return <div style={{color:'#ef4444',textAlign:'center',padding:'50px'}}>Error: {error}</div>;

  const statCards = [
    { title: 'EduBucks Balance', value: stats.balance, icon: TrendingUp, color: '#f59e0b', link: '/wallet' },
    { title: 'Resources Uploaded', value: stats.uploads, icon: Upload, color: '#3b82f6', link: '/upload' },
    { title: 'Total Downloads', value: stats.downloads, icon: Download, color: '#10b981', link: '/search' },
  ];

  return (
    <div style={{ color: 'white', fontFamily: 'Inter, sans-serif', padding: '10px' }}>
      
      {/* --- WELCOME SECTION (ONLY THIS TEXT IS BLACK) --- */}
      <header style={{ marginBottom: '48px', padding: '20px 0' }}>
        <h1 style={{ 
          fontSize: '3rem', 
          fontWeight: '800', 
          margin: '0', 
          color: '#ffffff', // Change to white for the welcome text
          letterSpacing: '-0.025em' 
        }}>
          Welcome to EduExchanger
        </h1>
        <p style={{ color: '#94a3b8', marginTop: '12px', fontSize: '1.2rem', maxWidth: '600px', lineHeight: '1.6' }}>
           Manage your resources and EduBucks all in one place.
        </p>
      </header>

      {/* --- STATS GRID (STAYS DARK) --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.link} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ 
                backgroundColor: '#1e293b', 
                padding: '28px', 
                borderRadius: '24px', 
                border: '1px solid #334155',
                transition: 'all 0.3s ease',
              }}>
                <div style={{ 
                  width: '52px', height: '52px', borderRadius: '14px', 
                  backgroundColor: `${stat.color}20`, 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  marginBottom: '20px',
                  border: `1px solid ${stat.color}40`
                }}>
                  <Icon size={26} color={stat.color} />
                </div>
                <div style={{ fontSize: '0.95rem', color: '#94a3b8', fontWeight: '500' }}>{stat.title}</div>
                <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '6px', color: '#ffffff' }}>
                  {stat.value}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* --- CALL TO ACTION --- */}
      <div style={{ 
        marginTop: '56px', 
        padding: '50px', 
        textAlign: 'center', 
        backgroundColor: '#0f172a',
        border: '2px dashed #334155', 
        borderRadius: '32px' 
      }}>
         <h3 style={{ color: '#ffffff', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px' }}>
           Ready to upload your first resource?
         </h3>
         <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '24px' }}>
           Help your fellow students and earn 20 EduBucks when someone downloads your resource.
         </p>
         <button 
           onClick={() => navigate('/upload')}
           style={{ 
            backgroundColor: '#2563eb', 
            color: 'white', 
            padding: '16px 40px', 
            borderRadius: '16px', 
            border: 'none', 
            fontWeight: 'bold', 
            fontSize: '1rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
           }}
         >
            Get Started <ArrowRight size={18} />
         </button>
      </div>
    </div>
  );
}

export default Dashboard;