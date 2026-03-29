import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, CheckCircle2, Clock, User, EyeOff, Eye, AlertCircle, ArrowRight 
} from 'lucide-react';

export function RequestTutoring() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState('public');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Mock balance check
  const balance = 120; 

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      setSubmitSuccess(true);
    }, 1500);
  };

  const styles = {
    container: { color: 'white', fontFamily: 'Inter, sans-serif' },
    headerText: { fontSize: '2.5rem', fontWeight: '800', color: '#ffffff', margin: '0' },
    subText: { color: '#94a3b8', marginTop: '10px', marginBottom: '32px' },
    card: {
      backgroundColor: '#1e293b',
      padding: '30px',
      borderRadius: '24px',
      border: '1px solid #334155',
      marginBottom: '24px'
    },
    label: { display: 'block', marginBottom: '8px', color: '#cbd5e1', fontWeight: '500' },
    input: {
      width: '100%',
      padding: '12px',
      borderRadius: '12px',
      backgroundColor: '#0f172a',
      border: '1px solid #334155',
      color: 'white',
      marginBottom: '20px',
      outline: 'none'
    },
    textarea: {
      width: '100%',
      padding: '12px',
      borderRadius: '12px',
      backgroundColor: '#0f172a',
      border: '1px solid #334155',
      color: 'white',
      minHeight: '120px',
      marginBottom: '20px',
      fontFamily: 'inherit'
    },
    privacyOption: (selected) => ({
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '16px',
      borderRadius: '16px',
      border: `2px solid ${selected ? '#2563eb' : '#334155'}`,
      backgroundColor: selected ? '#1e293b' : '#0f172a',
      cursor: 'pointer',
      transition: '0.2s',
      marginBottom: '12px'
    }),
    submitBtn: {
      backgroundColor: '#2563eb',
      color: 'white',
      padding: '16px 32px',
      borderRadius: '14px',
      border: 'none',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      width: '100%'
    }
  };

  if (submitSuccess) {
    return (
      <div style={{ ...styles.container, textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ width: '80px', height: '80px', backgroundColor: '#059669', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <CheckCircle2 size={40} color="white" />
        </div>
        <h2 style={styles.headerText}>Request Sent!</h2>
        <p style={styles.subText}>Tutors in the community will be notified of your request.</p>
        <button onClick={() => navigate('/dashboard')} style={{ ...styles.submitBtn, width: 'auto', margin: '0 auto' }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={{ ...styles.headerText, color: '#ffffff' }}>Request Tutoring</h1>
      <p style={styles.subText}>Get personalized help for 10 EduBucks per session.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '32px' }}>
        
        {/* Form Section */}
        <div style={styles.card}>
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Subject</label>
            <select style={styles.input} value={subject} onChange={(e) => setSubject(e.target.value)} required>
              <option value="">Select a subject...</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Physics">Physics</option>
              <option value="Business IT">Business IT</option>
            </select>

            <label style={styles.label}>What do you need help with?</label>
            <textarea 
              style={styles.textarea} 
              placeholder="e.g. I'm struggling with C++ pointers and memory management..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <label style={styles.label}>Privacy Setting</label>
            <div onClick={() => setPrivacy('public')} style={styles.privacyOption(privacy === 'public')}>
              <Eye size={20} color={privacy === 'public' ? '#60a5fa' : '#94a3b8'} />
              <div>
                <div style={{ fontWeight: '600' }}>Public Request</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Your name and request will be visible to all tutors.</div>
              </div>
            </div>

            <div onClick={() => setPrivacy('private')} style={styles.privacyOption(privacy === 'private')}>
              <EyeOff size={20} color={privacy === 'private' ? '#60a5fa' : '#94a3b8'} />
              <div>
                <div style={{ fontWeight: '600' }}>Private (Incognito)</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Hide your identity until you agree to connect.</div>
              </div>
            </div>

            <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#7c3aed20', border: '1px solid #7c3aed40', borderRadius: '12px', display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <GraduationCap color="#a78bfa" />
              <div style={{ fontSize: '0.9rem', color: '#c4b5fd' }}>
                <strong>Cost: 10 EduBucks</strong><br/>
                Deducted only after the session is complete.
              </div>
            </div>

            <button type="submit" style={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Post Tutoring Request'} <ArrowRight size={18} />
            </button>
          </form>
        </div>

        {/* Sidebar Info */}
        <div>
          <div style={styles.card}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem' }}>Tutoring Tips</h3>
            <ul style={{ padding: '0', listStyle: 'none', color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px' }}>• Be specific about the topic you find difficult.</li>
              <li style={{ marginBottom: '12px' }}>• Mention if you have a CAT or exam coming up.</li>
              <li style={{ marginBottom: '12px' }}>• Set a clear time when you are available to meet.</li>
            </ul>
          </div>
          
          <div style={{ ...styles.card, border: '1px dashed #3b82f640', textAlign: 'center' }}>
            <AlertCircle size={32} color="#3b82f6" style={{ marginBottom: '12px' }} />
            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{balance} EB</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Current Balance</div>
          </div>
        </div>

      </div>
    </div>
  );
}