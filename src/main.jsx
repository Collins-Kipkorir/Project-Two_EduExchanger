import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'; 

import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './Components/ProtectedRoute';

import Login from './Components/Auth/Login'; 
import Signup from './Components/Auth/Signup';
import { Dashboard } from './Pages/Dashboard/Dashboard';
import { Layout } from './Components/Layout/Layout';
import { UploadResource } from './Pages/Dashboard/Upload Resources';
import { SearchResources } from './Pages/Dashboard/SearchResources';
import { Wallet } from './Pages/Dashboard/Wallet';
import { Settings } from './Pages/Dashboard/Settings';
import { AdminDashboard } from './Pages/Dashboard/AdminDashboard';

const root = createRoot(document.getElementById('root'));


root.render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<UploadResource />} /> 
            <Route path="/search" element={<SearchResources />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
