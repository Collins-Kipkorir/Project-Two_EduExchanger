import React from 'react';
import { Upload, Download, GraduationCap, TrendingUp, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function Dashboard() {
  const navigate = useNavigate();
  const balance = 120;
  const myUploads = 5;
  const totalDownloads = 24;
  const pendingRequests = 2;

  const stats = [
    { title: 'EduBucks Balance', value: balance, icon: TrendingUp, color: '#f59e0b', link: '/wallet' },
    { title: 'Resources Uploaded', value: myUploads, icon: Upload, color: '#3b82f6', link: '/upload' },
    { title: 'Total Downloads', value: totalDownloads, icon: Download, color: '#10b981', link: '/search' },
    { title: 'Tutoring Requests', value: pendingRequests, icon: GraduationCap, color: '#8b5cf6', link: '/tutoring' },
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
          Manage your resources, tutoring, and EduBucks all in one place.
        </p>
      </header>

      {/* --- STATS GRID (STAYS DARK) --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
        {stats.map((stat) => {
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
           Help your fellow students and earn 5 EduBucks for every approved resource.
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