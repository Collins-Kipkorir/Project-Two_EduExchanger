import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'; 

import Login from './Components/Auth/Login'; 
import Signup from './Components/Auth/Signup';
import { Dashboard } from './Pages/Dashboard/Dashboard';
import { Layout } from './Components/Layout/Layout';
import { UploadResource } from './Pages/Dashboard/Upload Resources'; // <--- Check this path!
import { SearchResources } from './Pages/Dashboard/SearchResources'; // <--- Check this path!
import { RequestTutoring } from './Pages/Dashboard/RequestTutoring'; // <--- Check this path!
import { Wallet } from './Pages/Dashboard/Wallet'; // <--- Check this path!
import { Settings } from './Pages/Dashboard/Settings'; // <--- Check this path!
const root = createRoot(document.getElementById('root'));


root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadResource />} /> 
          <Route path="/search" element={<SearchResources />} />
          <Route path="/tutoring" element={<RequestTutoring />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);