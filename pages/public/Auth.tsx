
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { mockLogin, mockRegister } from '../../services/mockBackend';
import { useNavigate, Link } from 'react-router-dom';
import { GlassCard, InputField, PrimaryButton } from '../../components/UIComponents';
import { UserRole } from '../../types';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await mockLogin(email, password);
      login(user); // Sync to context
      
      // Redirect based on Role
      if (user.role === UserRole.ADMIN) {
        console.log("Redirecting to Admin Dashboard");
        navigate('/admin/dashboard', { replace: true });
      } else {
        console.log("Redirecting to User Dashboard");
        navigate('/user/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-nexus-darker relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-nexus-dark via-nexus-darker to-black z-0"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-nexus-gold/5 rounded-full blur-[100px]"></div>

      <GlassCard className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-nexus-gold mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to Nexus Trading Institute</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 rounded text-sm">{error}</div>}

        <form onSubmit={handleSubmit}>
          <InputField label="Email Address" type="email" value={email} onChange={(e: any) => setEmail(e.target.value)} required />
          <InputField label="Password" type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} required />
          
          <PrimaryButton type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </PrimaryButton>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Don't have an account? <Link to="/signup" className="text-nexus-gold hover:underline">Join the Academy</Link>
        </div>
      </GlassCard>
    </div>
  );
};

export const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    setLoading(true);
    try {
      const user = await mockRegister(name, email, password, referralCode);
      login(user);
      navigate('/user/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-nexus-darker relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-nexus-dark via-nexus-darker to-black z-0"></div>

      <GlassCard className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-nexus-gold mb-2">Join Nexus</h1>
          <p className="text-gray-400">Start your professional trading journey</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 rounded text-sm">{error}</div>}

        <form onSubmit={handleSubmit}>
          <InputField label="Full Name" value={name} onChange={(e: any) => setName(e.target.value)} required />
          <InputField label="Email Address" type="email" value={email} onChange={(e: any) => setEmail(e.target.value)} required />
          <InputField label="Password" type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} required />
          <InputField label="Confirm Password" type="password" value={confirmPassword} onChange={(e: any) => setConfirmPassword(e.target.value)} required />
          <InputField label="Referral Code (Optional)" value={referralCode} onChange={(e: any) => setReferralCode(e.target.value)} placeholder="e.g. ALI1234" />
          
          <PrimaryButton type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </PrimaryButton>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Already a member? <Link to="/login" className="text-nexus-gold hover:underline">Sign In</Link>
        </div>
      </GlassCard>
    </div>
  );
};
