import React, { useState, useRef } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { resourceService, API_BASE } from '../../services/api';

export function UploadResource() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Notes');
  const [subjectCode, setSubjectCode] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const allowedTypes = ['.pdf', '.docx', '.png', '.jpg', '.jpeg'];
    const extension = '.' + selectedFile.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(extension)) {
      setError('Please upload a PDF, DOCX, PNG, or JPG file');
      return;
    }
    setFile(selectedFile);
    setError('');
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category_id', category === 'Notes' ? 1 : 2);
      formData.append('subject_code', subjectCode);
      formData.append('file', file);

      const response = await fetch(API_BASE + '/api/resources/upload.php', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'X-Test-User': `${userData.id}:${userData.role}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }
      
      setSuccess(true);
      window.dispatchEvent(new Event('balanceUpdated'));
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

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
        <h2 style={{fontSize: '1.5rem', fontWeight: 'bold'}}>Upload Submitted!</h2>
        <p style={{color: '#94a3b8', marginTop: '10px'}}>Your resource is pending admin approval. You'll earn 20 EduBucks when someone downloads your resource.</p>
        <button onClick={() => navigate('/dashboard')} style={{marginTop: '24px', backgroundColor: '#2563eb', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold'}}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={{ fontSize: '2.2rem', fontWeight: 'bold', color: '#ffffff' }}>Upload Resources</h1>
      <p style={{ color: '#94a3b8' }}>Help others and grow your EduBucks balance.</p>

      <form onSubmit={handleSubmit} style={cardStyle}>
        {error && (
          <div style={{ color: '#ef4444', marginBottom: '16px', padding: '12px', backgroundColor: '#fef2f2', borderRadius: '8px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: '20px' }}>
          <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Resource Title</label>
          <input required style={inputStyle} placeholder="e.g. Introduction to Programming Notes" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Category</label>
            <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Notes</option>
              <option>Past Papers</option>
            </select>
          </div>
          <div>
            <label style={{fontSize: '0.9rem', color: '#94a3b8'}}>Subject Code</label>
            <input required style={inputStyle} placeholder="BIT 2204" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} />
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          style={{ display: 'none' }}
        />

        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{ 
            border: `2px dashed ${dragOver ? '#3b82f6' : '#334155'}`, 
            padding: '50px', borderRadius: '20px', 
            textAlign: 'center', marginBottom: '20px', backgroundColor: '#0f172a', cursor: 'pointer',
            transition: 'border-color 0.2s'
          }}
        >
          {file ? (
            <div>
              <CheckCircle2 size={40} color="#22c55e" style={{margin: '0 auto'}} />
              <p style={{color: '#22c55e', marginTop: '15px', fontWeight: 'bold'}}>{file.name}</p>
              <p style={{color: '#94a3b8', fontSize: '0.8rem', marginTop: '5px'}}>Click to change file</p>
            </div>
          ) : (
            <div>
              <Upload size={40} color="#3b82f6" style={{margin: '0 auto'}} />
              <p style={{color: '#94a3b8', marginTop: '15px'}}>Drop your PDF, DOCX or PNG here</p>
              <p style={{color: '#64748b', fontSize: '0.8rem', marginTop: '5px'}}>or click to browse</p>
            </div>
          )}
        </div>

        <button type="submit" disabled={uploading} style={{ 
          width: '100%', padding: '16px', borderRadius: '15px', border: 'none', 
          background: 'linear-gradient(to right, #2563eb, #9333ea)', color: 'white', 
          fontWeight: 'bold', fontSize: '1.1rem', cursor: uploading ? 'not-allowed' : 'pointer',
          opacity: uploading ? 0.7 : 1
        }}>
          {uploading ? "Uploading..." : "Upload & Earn 20 EduBucks"}
        </button>
      </form>
    </div>
  );
}