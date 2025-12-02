import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import authService from '../../services/auth';
import BrandLogo from '../../components/BrandLogo';

const Register: React.FC = () => {
  const { register, auth } = useAppStore();
  const [formData, setFormData] = useState({
    email: '',
    alias: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!authService.validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.alias.trim()) {
      newErrors.alias = 'Display name is required';
    } else if (formData.alias.trim().length < 2) {
      newErrors.alias = 'Display name must be at least 2 characters';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordValidation = authService.validatePassword(formData.password);
      if (!passwordValidation.valid) {
        newErrors.password = passwordValidation.message || 'Invalid password';
      }
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    await register(formData.email, formData.alias, formData.password);
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 font-sans bg-background text-foreground">
      {/* Left Side - Illustration/Brand */}
      <div className="hidden md:flex relative items-center justify-center overflow-hidden bg-card p-12 order-2">
        <div className="absolute inset-0 bg-secondary/30"></div>
        <div className="absolute top-[-20%] left-[-20%] w-96 h-96 bg-primary/20 rounded-full opacity-30 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-96 h-96 bg-pop-yellow rounded-full opacity-20 blur-3xl animate-pulse delay-1000"></div>
        
        <div className="relative z-10 text-center">
          <div className="bg-white p-8 rounded-full shadow-xl mb-8 inline-block ring-8 ring-white/50">
            <BrandLogo className="h-32 w-auto text-primary" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-foreground mb-4">Join NoWasté</h2>
          <p className="text-xl text-muted-foreground max-w-sm mx-auto">
            Start saving food, money, and the planet today.
          </p>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="flex items-center justify-center p-6 md:p-12 bg-background relative overflow-hidden order-1">
        <div className="w-full max-w-md relative z-10">
          <div className="mb-8 text-center md:text-left">
            <div className="md:hidden flex justify-center mb-6">
               <BrandLogo className="h-16 w-auto text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Create Account</h1>
            <p className="text-muted-foreground mt-2">Sign up for free and start tracking</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-bold ml-1 text-foreground/80">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-5 py-3 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.email ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                placeholder="hello@example.com"
                autoComplete="email"
                disabled={auth.isLoading}
              />
              {errors.email && <span className="text-xs font-bold text-destructive ml-1">{errors.email}</span>}
            </div>

            <div className="space-y-2">
              <label htmlFor="alias" className="text-sm font-bold ml-1 text-foreground/80">Display Name</label>
              <input
                type="text"
                id="alias"
                name="alias"
                value={formData.alias}
                onChange={handleInputChange}
                className={`w-full px-5 py-3 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.alias ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                placeholder="Chef John"
                autoComplete="name"
                disabled={auth.isLoading}
              />
              {errors.alias && <span className="text-xs font-bold text-destructive ml-1">{errors.alias}</span>}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-bold ml-1 text-foreground/80">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-5 py-3 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.password ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  disabled={auth.isLoading}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <span className="text-xs font-bold text-destructive ml-1">{errors.password}</span>}
              <div className="text-[10px] font-medium text-muted-foreground ml-1">Must contain uppercase, lowercase, and number (min 6 chars)</div>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-bold ml-1 text-foreground/80">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full px-5 py-3 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.confirmPassword ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  disabled={auth.isLoading}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && <span className="text-xs font-bold text-destructive ml-1">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className={`w-full py-4 rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all mt-2 ${auth.isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              disabled={auth.isLoading}
            >
              {auth.isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
