import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';

const Login: React.FC = () => {
  const { login, auth, error } = useAppStore();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Debug: Monitor auth state changes
  useEffect(() => {
    console.log('🔍 Auth state changed:', {
      isAuthenticated: auth.isAuthenticated,
      currentUser: auth.currentUser?.email,
      isLoading: auth.isLoading
    });
  }, [auth.isAuthenticated, auth.currentUser, auth.isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    console.log('🔐 Login attempt with:', { email: formData.email, password: '***' });
    
    try {
      await login(formData.email, formData.password);
      console.log('✅ Login successful, should redirect now');
    } catch (err) {
      console.error('❌ Login error:', err);
      setErrors({ general: error || 'Login failed. Please try again.' });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="material-icons logo-icon">restaurant</span>
            <h1 className="auth-title">NoWasté</h1>
          </div>
          <p className="auth-subtitle">Track your food, reduce waste</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {errors.general && (
            <div className="form-error general-error">
              <span className="material-icons">error</span>
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <div className="input-wrapper">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email"
                autoComplete="email"
                disabled={auth.isLoading}
              />
              <span className="material-icons input-icon">email</span>
            </div>
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={auth.isLoading}
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-icons">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <button
            type="submit"
            className={`btn btn-primary btn-large auth-submit ${auth.isLoading ? 'loading' : ''}`}
            disabled={auth.isLoading}
          >
            {auth.isLoading ? (
              <span className="btn-loading">
                <span className="spinner spinner-small"></span>
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="demo-credentials">
          <div className="demo-header">
            <span className="material-icons">info</span>
            <span>Demo Account</span>
          </div>
          <div className="demo-info">
            <p><strong>Email:</strong> admin@nowaste.com</p>
            <p><strong>Password:</strong> Admin123!</p>
          </div>
          <button 
            onClick={async () => {
              // Debug function to test authentication manually
              console.log('🔧 Manual auth test starting...');
              
              try {
                // Import services for testing
                const authService = (await import('../../services/auth')).default;
                const databaseService = (await import('../../services/database')).default;
                
                // Test 1: Check if admin exists
                const adminUser = await databaseService.getUserByEmail('admin@nowaste.com');
                console.log('🔍 Manual test - Admin user:', adminUser ? 'EXISTS' : 'NOT FOUND');
                
                if (adminUser) {
                  // Test 2: Check password hashing
                  const testPassword = 'Admin123!';
                  const hashedTest = authService.hashPassword(testPassword);
                  console.log('🔒 Manual test - Password comparison:', {
                    storedHash: adminUser.password,
                    testHash: hashedTest,
                    match: adminUser.password === hashedTest
                  });
                  
                  // Test 3: Try direct login
                  try {
                    const loginResult = await authService.login('admin@nowaste.com', 'Admin123!');
                    console.log('✅ Manual test - Direct login successful:', loginResult);
                  } catch (loginError) {
                    console.error('❌ Manual test - Direct login failed:', loginError);
                  }
                } else {
                  console.log('❌ Manual test - Cannot test login, admin user not found');
                }
              } catch (error) {
                console.error('❌ Manual test error:', error);
              }
            }}
            className="btn btn-secondary btn-small"
            type="button"
            style={{ marginTop: '8px' }}
          >
            🔧 Debug Auth
          </button>
          <button 
            onClick={async () => {
              if (confirm('This will clear all data and recreate the admin account. Continue?')) {
                console.log('🗑️ Clearing database...');
                
                try {
                  // Clear all data
                  localStorage.clear();
                  const dbName = 'nowaste-db';
                  const deleteReq = indexedDB.deleteDatabase(dbName);
                  
                  deleteReq.onsuccess = async () => {
                    console.log('✅ Database cleared');
                    
                    // Reinitialize everything
                    const { initializeStore } = await import('../../store/useAppStore');
                    await initializeStore();
                    
                    console.log('✅ Store reinitialized');
                    window.location.reload();
                  };
                  
                  deleteReq.onerror = () => {
                    console.error('❌ Failed to clear database');
                  };
                } catch (error) {
                  console.error('❌ Error clearing data:', error);
                }
              }
            }}
            className="btn btn-danger btn-small"
            type="button"
            style={{ marginTop: '8px', marginLeft: '8px' }}
          >
            🗑️ Reset DB
          </button>
        </div>

        <div className="auth-footer">
          <p className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login; 