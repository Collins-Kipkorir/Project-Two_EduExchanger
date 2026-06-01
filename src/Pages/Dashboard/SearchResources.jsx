import React, { useState, useEffect } from 'react';
import { Search, Download, BookOpen, FileText, X } from 'lucide-react';
import { API_BASE } from '../../services/api';

export function SearchResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const fetchResources = async () => {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      console.log('Token present:', !!token);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (filterType !== 'all') params.append('category', filterType);
      
      try {
        const response = await fetch(`http://localhost:8080/api/resources/search.php?${params}`, {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'X-Test-User': `${userData.id}:${userData.role}`
          }
        });
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Search response:', data);
        const list = data?.data?.resources || data?.resources || [];
        console.log('Resources list:', list);
        setResources(list);
      } catch (err) {
        console.error('Failed to fetch resources:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, [searchQuery, filterType]);

  const handleDownload = async (resourceId, fileName) => {
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await fetch(API_BASE + `/api/files/download.php?id=${resourceId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        }
      });
      
      if (!response.ok) {
        alert('Failed to download file');
        return;
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download file');
    }
  };

  const filteredResources = resources;

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    subText: { color: '#94a3b8', marginTop: '10px', marginBottom: '32px' },
    searchCard: {
      backgroundColor: '#1e293b',
      padding: '24px',
      borderRadius: '20px',
      border: '1px solid #334155',
      marginBottom: '32px'
    },
    input: {
      width: '100%',
      padding: '14px 45px',
      borderRadius: '12px',
      backgroundColor: '#0f172a',
      border: '1px solid #334155',
      color: 'white',
      fontSize: '1rem',
      outline: 'none'
    },
    resourceCard: {
      backgroundColor: '#1e293b',
      padding: '20px',
      borderRadius: '18px',
      border: '1px solid #334155',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      marginBottom: '16px',
      transition: '0.2s'
    },
    badge: (type) => ({
      padding: '4px 12px',
      borderRadius: '99px',
      fontSize: '0.75rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      backgroundColor: type === 'notes' ? '#2563eb30' : '#7c3aed30',
      color: type === 'notes' ? '#60a5fa' : '#a78bfa',
      border: `1px solid ${type === 'notes' ? '#2563eb' : '#7c3aed'}`
    }),
    downloadBtn: {
      backgroundColor: '#2563eb',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '10px',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }
  };

  return (
    <div style={styles.container}>
      {/* --- HEADER (WHITE TEXT) --- */}
      <h1 style={styles.headerText}>Search Resources</h1>
      <p style={styles.subText}>Browse and download materials from the EduExchanger community.</p>

      {/* --- SEARCH BAR --- */}
      <div style={styles.searchCard}>
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search style={{ position: 'absolute', left: '15px', top: '16px', color: '#64748b' }} size={20} />
          <input 
            style={styles.input} 
            placeholder="Search by title, subject, or unit code..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <X 
              style={{ position: 'absolute', right: '15px', top: '16px', color: '#64748b', cursor: 'pointer' }} 
              size={20} 
              onClick={() => setSearchQuery('')}
            />
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => setFilterType('all')}
            style={{ ...styles.badge('notes'), opacity: filterType === 'all' ? 1 : 0.5, cursor: 'pointer' }}
          >All</button>
          <button 
            onClick={() => setFilterType('notes')}
            style={{ ...styles.badge('notes'), opacity: filterType === 'notes' ? 1 : 0.5, cursor: 'pointer' }}
          >Notes</button>
          <button 
            onClick={() => setFilterType('past-papers')}
            style={{ ...styles.badge('past-papers'), opacity: filterType === 'past-papers' ? 1 : 0.5, cursor: 'pointer' }}
          >Past Papers</button>
        </div>
      </div>

      {/* --- RESULTS GRID --- */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {filteredResources.map(resource => (
          <div key={resource.id} style={styles.resourceCard}>
            <div style={{ 
              width: '60px', height: '60px', borderRadius: '14px', 
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {resource.category_slug === 'notes' ? <BookOpen color="white" size={28} /> : <FileText color="white" size={28} />}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>{resource.title}</h3>
                <span style={styles.badge(resource.category_slug)}>{resource.category}</span>
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                {resource.subject_code} • Uploaded by {resource.uploaded_by}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '8px' }}>{resource.downloads || 0} Downloads</div>
              <button style={styles.downloadBtn} onClick={() => handleDownload(resource.id, resource.title)}>
                <Download size={18} /> Download for 20 EB
              </button>
            </div>
          </div>
        ))}

        {filteredResources.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <Search size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No resources match your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchResources;