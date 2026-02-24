
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login, Signup } from './pages/public/Auth';
import { UserDashboard } from './pages/user/UserDashboard';
import { Courses } from './pages/user/Courses';
import { NexusAI } from './pages/user/NexusAI';
import { Signals } from './pages/user/Signals';
import { Profile } from './pages/user/Profile';
import { Reviews } from './pages/user/Reviews';
import { Wallet } from './pages/user/Wallet';
import { Referrals } from './pages/user/Referrals';
import { Investments } from './pages/user/Investments';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminInvestments } from './pages/admin/AdminInvestments';
import { AdminCourses } from './pages/admin/AdminCourses';
import { AdminSignals } from './pages/admin/AdminSignals';
import { AdminReviews } from './pages/admin/AdminReviews';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminSettings } from './pages/admin/AdminSettings';

import { AppLayout } from './components/Layout';
import { UserRole } from './types';

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: UserRole[] }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen bg-nexus-dark flex items-center justify-center text-nexus-gold">Loading Nexus...</div>;
  
  if (!user) return <Navigate to="/login" replace />;
  
  // Strict Role Check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === UserRole.ADMIN ? "/admin/dashboard" : "/user/dashboard"} replace />;
  }
  
  return <AppLayout><Outlet /></AppLayout>;
};

const App = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* USER ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={[UserRole.USER]} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/courses" element={<Courses />} />
            <Route path="/user/nexus-ai" element={<NexusAI />} />
            <Route path="/user/signals" element={<Signals />} />
            <Route path="/user/wallet" element={<Wallet />} />
            <Route path="/user/referrals" element={<Referrals />} />
            <Route path="/user/investments" element={<Investments />} />
            <Route path="/user/profile" element={<Profile />} />
            <Route path="/user/reviews" element={<Reviews />} />
          </Route>
          
          {/* ADMIN ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/investments" element={<AdminInvestments />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/signals" element={<AdminSignals />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
