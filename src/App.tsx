import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAppStore } from './store/useAppStore';
import authService from './services/auth';

// Lazy load pages for code splitting
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const AddItem = lazy(() => import('./pages/AddItem/AddItem'));
const Settings = lazy(() => import('./pages/Settings/Settings'));
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));

function App() {
  const { auth } = useAppStore();

  // Check for existing session on app load
  useEffect(() => {
    const currentUser = authService.getCurrentSession();
    if (currentUser) {
      useAppStore.setState(state => ({
        ...state,
        auth: {
          ...state.auth,
          isAuthenticated: true,
          currentUser
        }
      }));
    }
  }, []);

  return (
    <ErrorBoundary>
      <div className="app">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={
              auth.isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            } />
            <Route path="/register" element={
              auth.isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
            } />
            
            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/add" element={
              <ProtectedRoute>
                <Layout>
                  <AddItem />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/edit/:id" element={
              <ProtectedRoute>
                <Layout>
                  <AddItem />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Fallback */}
            <Route path="*" element={
              auth.isAuthenticated ? 
                <Navigate to="/dashboard" replace /> : 
                <Navigate to="/login" replace />
            } />
          </Routes>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export default App; 