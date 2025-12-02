import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import IconBurst from '../../components/IconBurst';
import { useAppStore } from '../../store/useAppStore';
import authService from '../../services/auth';

const Login: React.FC = () => {
  const { login, auth, error } = useAppStore();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const navigate = useNavigate();
  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [auth.isAuthenticated, navigate]);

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
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await login(formData.email, formData.password);
    } catch (err) {
      setErrors({ general: error || 'Login failed. Please try again.' });
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 font-sans bg-background text-foreground">
      {/* Left Side - Illustration/Brand */}
      <div className="hidden md:flex relative items-center justify-center overflow-hidden bg-card p-12">
        <IconBurst />
        <div className="absolute inset-0 bg-primary/10"></div>
        <div className="absolute top-[-20%] right-[-20%] w-96 h-96 bg-pop-yellow rounded-full opacity-20 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-20%] left-[-20%] w-96 h-96 bg-accent rounded-full opacity-20 blur-3xl animate-pulse delay-700"></div>
        
        <div className="relative z-10 text-center">
          <div className="bg-white p-8 rounded-full shadow-xl mb-8 inline-block ring-8 ring-white/50">
            <BrandLogo className="h-32 w-auto text-primary" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-foreground mb-4">Welcome Back!</h2>
          <p className="text-xl text-muted-foreground max-w-sm mx-auto">
            Continue your journey to a waste-free kitchen.
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex items-center justify-center p-6 md:p-12 bg-background relative overflow-hidden">
        {/* Mobile Background Decorations */}
        <div className="md:hidden absolute top-[-10%] right-[-10%] w-64 h-64 bg-card rounded-full opacity-30 blur-3xl"></div>
        
        <div className="w-full max-w-md relative z-10">
          <div className="mb-8 text-center md:text-left">
            <div className="md:hidden flex justify-center mb-6">
               <BrandLogo className="h-16 w-auto text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Sign In</h1>
            <p className="text-muted-foreground mt-2">Enter your details to access your account</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {errors.general && (
              <div className="p-4 rounded-2xl bg-destructive/10 text-destructive text-sm font-medium flex items-center gap-2">
                ⚠️ {errors.general}
              </div>
            )}
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-bold ml-1 text-foreground/80">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-5 py-4 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.email ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                placeholder="hello@example.com"
                autoComplete="email"
                disabled={auth.isLoading}
              />
              {errors.email && <span className="text-xs font-bold text-destructive ml-1">{errors.email}</span>}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label htmlFor="password" className="text-sm font-bold text-foreground/80">Password</label>
                <button type="button" className="text-xs font-bold text-primary hover:underline">Forgot?</button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-5 py-4 rounded-2xl bg-white border-2 focus:outline-none focus:ring-4 transition-all ${errors.password ? 'border-destructive focus:ring-destructive/20' : 'border-transparent shadow-sm focus:border-primary focus:ring-primary/20'}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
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
            </div>

            <button
              type="submit"
              className={`w-full py-4 rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all ${auth.isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              disabled={auth.isLoading}
            >
              {auth.isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-primary hover:underline">
                Create free account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
