import React, { useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function UploadResource() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Manual styles to match your Dark Dashboard
  const containerStyle = { color: 'white', fontFamily: 'sans-serif', padding: '20px' };
  const cardStyle = {
    backgroundColor: '#1e293b',
    padding: '32px',
    borderRadius: '24px',
    border: '1px solid #334155',
    marginTop: '20px'
  };
  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    color: 'white',
    marginTop: '8px',
    outline: 'none'
  };

  if (success) {
    return (
      <div style={{...cardStyle, textAlign: 'center', maxWidth: '500px', margin: '100px auto'}}>
        <CheckCircle2 size={60} color="#22c55e" style={{marginBottom: '20px'}} />
        <h2 style={{fontSize: '1.5rem', fontWeight: 'bold'}}>Upload Successful!</h2>
        <p style={{color: '#94a3b8', marginTop: '10px'}}>5 EduBucks added to your wallet.</p>
        <button onClick={() => navigate('/dashboard')} style={{marginTop: '24px', backgroundColor: '#2563eb', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold'}}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={{ fontSize: '2.2rem', fontWeight: 'bold', color: '#ffffff' }}>Upload Resources</h1>
      <p style={{ color: '#94a3b8' }}>Help others and grow your EduBucks balance.</p>

      <form onSubmit={(e) => { e.preventDefault(); setUploading(true); setTimeout(() => setSuccess(true), 1500); }} style={cardStyle}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Resource Title</label>
          <input required style={inputStyle} placeholder="e.g. Introduction to Programming Notes" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Category</label>
            <select style={inputStyle}>
              <option>Notes</option>
              <option>Past Papers</option>
            </select>
          </div>
          <div>
            <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Subject Code</label>
            <input required style={inputStyle} placeholder="BIT 2204" />
          </div>
        </div>

        <div style={{ 
          border: '2px dashed #334155', padding: '50px', borderRadius: '20px', 
          textAlign: 'center', marginBottom: '20px', backgroundColor: '#0f172a', cursor: 'pointer' 
        }}>
          <Upload size={40} color="#3b82f6" style={{margin: '0 auto'}} />
          <p style={{color: '#94a3b8', marginTop: '15px'}}>Drop your PDF, DOCX or PNG here</p>
        </div>

        <button type="submit" style={{ 
          width: '100%', padding: '16px', borderRadius: '15px', border: 'none', 
          background: 'linear-gradient(to right, #2563eb, #9333ea)', color: 'white', 
          fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer' 
        }}>
          {uploading ? "Uploading..." : "Upload & Earn 5 EduBucks"}
        </button>
      </form>
    </div>
  );
}