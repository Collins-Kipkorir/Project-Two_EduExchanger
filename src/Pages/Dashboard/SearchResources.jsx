import React, { useState, useMemo } from 'react';
import { Search, Download, BookOpen, FileText, Filter, X } from 'lucide-react';

export function SearchResources() {
  // Mock data since we are using inline styles and no external context for this block
  const [resources] = useState([
    { id: '1', title: 'Network Security Fundamentals', subject: 'Computer Networks', type: 'notes', uploadedBy: 'Collins', downloads: 12, date: '2026-03-15' },
    { id: '2', title: 'Data Structures CAT 1 2025', subject: 'Data Structures', type: 'past-papers', uploadedBy: 'Admin', downloads: 45, date: '2026-03-10' },
    { id: '3', title: 'React Hooks Deep Dive', subject: 'Software Engineering', type: 'notes', uploadedBy: 'Project Partner', downloads: 8, date: '2026-03-20' },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.subject.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || resource.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [resources, searchQuery, filterType]);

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
              {resource.type === 'notes' ? <BookOpen color="white" size={28} /> : <FileText color="white" size={28} />}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>{resource.title}</h3>
                <span style={styles.badge(resource.type)}>{resource.type.replace('-', ' ')}</span>
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                {resource.subject} • Uploaded by {resource.uploadedBy}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '8px' }}>{resource.downloads} Downloads</div>
              <button style={styles.downloadBtn} onClick={() => alert('Processing Download...')}>
                <Download size={18} /> Download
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