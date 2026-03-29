import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault(); 
    console.log("Logging in with:", studentId);
    navigate('/dashboard'); 
  };

  return (
    <div className="container">
      <div className="header">EduExchanger</div>
      <h1 className="auth-title">Log In</h1>

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="studentId">Student / Tutor ID</label>
          <input 
            type="text" 
            id="studentId" 
            placeholder="e.g. STRATH/2023/1234" 
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required 
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input 
            type="password" 
            id="password" 
            placeholder="At least 8 characters" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
        </div>

        <button type="submit" className="btn">Log In</button>
      </form>

      {/* FIXED: "Don't have an account" is now Gray and Sign up is Light Blue */}
      <div className="login-link" style={{ color: '#94a3b8', marginTop: '20px', fontSize: '0.9rem' }}>
        Don't have an account? <Link to="/signup" style={{ color: '#00d1ff', fontWeight: 'bold', textDecoration: 'none' }}>Sign up</Link>
      </div>

      {/* FIXED: The note is now visible in Gray */}
      <div className="note" style={{ color: '#94a3b8', marginTop: '15px', fontSize: '0.8rem', lineHeight: '1.4' }}>
        After logging in, you can upload resources and request tutoring sessions.
      </div>
    </div>
  );
}

export default Login;