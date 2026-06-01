import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    if (e) {
      e.preventDefault();
    }
    setError('');
    setLoading(true);

    try {
      const response = await fetch(API_BASE + '/api/auth/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: studentId, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Invalid credentials');
      }
      
      const userData = data?.data?.user || data.user;
      const token = data?.data?.token || data.token;
      
      if (!userData || !token) {
        throw new Error('Invalid response from server');
      }
      
      login(userData, token);
      
      if (userData?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">EduExchanger</div>
      <h1 className="auth-title">Log In</h1>

      {error && (
        <div style={{ color: '#ef4444', marginBottom: '16px', padding: '12px', backgroundColor: '#fef2f2', borderRadius: '8px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="studentId">Email or Student ID</label>
          <input 
            type="text" 
            id="studentId" 
            placeholder="Enter your email or student ID" 
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required 
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input 
              type={showPassword ? 'text' : 'password'} 
              id="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              style={{ paddingRight: '40px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                padding: '4px'
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          className="btn" 
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '15px' }}>
        <button
          type="button"
          onClick={() => {
            const email = prompt('Enter your email address:');
            if (email) {
              fetch(API_BASE + '/api/auth/forgot-password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
              })
              .then(res => res.json())
              .then(data => {
                alert(data.message || 'Please check your email for reset instructions.');
              });
            }
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            fontSize: '0.9rem',
            textDecoration: 'underline'
          }}
        >
          Forgot Password?
        </button>
      </div>

      <div className="login-link" style={{ color: '#94a3b8', marginTop: '20px', fontSize: '0.9rem' }}>
        Don't have an account? <Link to="/signup" style={{ color: '#00d1ff', fontWeight: 'bold', textDecoration: 'none' }}>Sign up</Link>
      </div>

      <div className="note" style={{ color: '#94a3b8', marginTop: '15px', fontSize: '0.8rem', lineHeight: '1.4' }}>
        After logging in, you can upload and access shared resources.
      </div>
    </div>
  );
}

export default Login;
