import React, { useState, useEffect } from 'react';
import { Check, X, FileText, User, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/api';

export function AdminDashboard() {
  const { user } = useAuth();
  const [pendingResources, setPendingResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [viewingFile, setViewingFile] = useState(null);

  useEffect(() => {
    fetchPendingResources();
  }, []);

  const fetchPendingResources = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await fetch(API_BASE + '/api/admin/pending-resources.php', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPendingResources(data.data?.pending_resources || []);
      }
    } catch (err) {
      console.error('Failed to fetch pending resources:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (resourceId) => {
    setProcessing(resourceId);
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await fetch(API_BASE + '/api/admin/approve-resource.php', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        },
        body: JSON.stringify({ resource_id: resourceId, action: 'approve' })
      });
      const data = await response.json();
      if (data.success) {
        alert(`Resource approved! ${data.data?.edubucks_awarded} EB awarded to user.`);
        setPendingResources(prev => prev.filter(r => r.id !== resourceId));
        window.dispatchEvent(new Event('balanceUpdated'));
      } else {
        alert(data.message || 'Failed to approve resource');
      }
    } catch (err) {
      alert('Failed to approve resource');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (resourceId) => {
    setProcessing(resourceId);
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await fetch(API_BASE + '/api/admin/approve-resource.php', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        },
        body: JSON.stringify({ resource_id: resourceId, action: 'reject' })
      });
      const data = await response.json();
      if (data.success) {
        alert('Resource rejected.');
        setPendingResources(prev => prev.filter(r => r.id !== resourceId));
      } else {
        alert(data.message || 'Failed to reject resource');
      }
    } catch (err) {
      alert('Failed to reject resource');
    } finally {
      setProcessing(null);
    }
  };

  const handleViewFile = async (resource) => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    try {
      const response = await fetch(API_BASE + `/api/files/download.php?id=${resource.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        }
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`HTTP ${response.status}: ${text}`);
      }
      
      const contentType = response.headers.get('content-type');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      setViewingFile({ 
        url, 
        name: resource.file_original_name, 
        type: contentType || resource.file_type,
        isJson: contentType?.includes('application/json')
      });
    } catch (err) {
      console.error('Error viewing file:', err);
      alert('Failed to load file: ' + err.message);
    }
  };

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif', padding: '20px' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    card: {
      backgroundColor: '#1e293b',
      padding: '24px',
      borderRadius: '20px',
      border: '1px solid #334155',
      marginBottom: '20px'
    },
    resourceItem: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      padding: '16px',
      backgroundColor: '#0f172a',
      borderRadius: '12px',
      border: '1px solid #334155',
      marginBottom: '12px'
    },
    btnApprove: {
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      marginRight: '8px'
    },
    btnReject: {
      backgroundColor: '#ef4444',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    btnView: {
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      textDecoration: 'none',
      fontSize: '0.9rem'
    }
  };

  if (loading) {
    return <div style={{...styles.container, textAlign: 'center'}}>Loading...</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.headerText}>Admin Dashboard</h1>
      <p style={{ color: '#94a3b8', marginTop: '10px', marginBottom: '32px' }}>
        Review and approve uploaded resources
      </p>

      <div style={styles.card}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>
          Pending Approvals ({pendingResources.length})
        </h2>

        {pendingResources.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>
            No pending resources to review
          </div>
        ) : (
          pendingResources.map(resource => (
            <div key={resource.id} style={styles.resourceItem}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '1.1rem', marginBottom: '8px' }}>
                  {resource.title}
                </div>
                <div style={{ display: 'flex', gap: '16px', color: '#94a3b8', fontSize: '0.9rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FileText size={14} /> {resource.file_original_name}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={14} /> {resource.first_name} {resource.last_name} ({resource.student_id})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> {new Date(resource.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
                  Category: {resource.category_name} | Subject: {resource.subject_code || 'N/A'}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => handleViewFile(resource)}
                    style={styles.btnView}
                  >
                    <FileText size={16} /> View File
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => handleApprove(resource.id)}
                    disabled={processing === resource.id}
                    style={styles.btnApprove}
                  >
                    <Check size={16} /> Approve
                  </button>
                  <button 
                    onClick={() => handleReject(resource.id)}
                    disabled={processing === resource.id}
                    style={styles.btnReject}
                  >
                    <X size={16} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {viewingFile && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1000,
          display: 'flex', flexDirection: 'column', padding: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ color: 'white', fontSize: '1rem' }}>{viewingFile.name}</span>
            <button
              onClick={() => {
                URL.revokeObjectURL(viewingFile.url);
                setViewingFile(null);
              }}
              style={{
                backgroundColor: '#ef4444', color: 'white', border: 'none',
                padding: '8px 16px', borderRadius: '8px', cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
          <div style={{ flex: 1, width: '100%', borderRadius: '8px', backgroundColor: 'white', overflow: 'hidden' }}>
            {viewingFile.isJson ? (
              <div style={{ padding: '20px', color: '#ef4444' }}>
                Error loading file. Check console for details.
              </div>
            ) : viewingFile.name?.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={viewingFile.url}
                style={{ width: '100%', height: '100%', border: 'none' }}
                title="File Preview"
              />
            ) : (
              <div style={{ 
                display: 'flex', flexDirection: 'column', alignItems: 'center', 
                justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px' 
              }}>
                <FileText size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />
                <p style={{ textAlign: 'center' }}>
                  Preview not available for this file type.<br />
                  The file will be downloaded when you click the button below.
                </p>
                <a
                  href={viewingFile.url}
                  download={viewingFile.name}
                  style={{
                    marginTop: '20px', backgroundColor: '#3b82f6', color: 'white',
                    padding: '12px 24px', borderRadius: '8px', textDecoration: 'none'
                  }}
                >
                  Download File
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}