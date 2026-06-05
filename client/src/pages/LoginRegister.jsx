import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ShieldAlert, Compass, Sparkles, Award, Shield, Landmark } from 'lucide-react';

export const LoginRegister = () => {
  const { login, register, developerMockLogin, error: authError } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Citizen');

  const validateForm = () => {
    const tempErrors = {};
    if (!email) tempErrors.email = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) tempErrors.email = 'Invalid email structure.';
    
    if (!password) tempErrors.password = 'Password cannot be blank.';
    else if (password.length < 6) tempErrors.password = 'Password must be at least 6 characters.';

    if (!isLogin && !name) tempErrors.name = 'Full name is required.';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
      // Success: redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      console.error('Authentication process failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeveloperMock = (selectedRole) => {
    developerMockLogin(selectedRole);
    window.location.href = '/dashboard';
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center py-12 px-4">
      {/* Background Crest Silhouette */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.015] pointer-events-none">
        <Landmark className="w-[500px] h-[500px]" />
      </div>

      <div className="w-full max-w-md relative z-10 flex flex-col gap-6">
        {/* Logo Banner */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-royal-500 text-brand-500 flex items-center justify-center font-black text-xl shadow-lg border border-brand-500/20">
            CC
          </div>
          <h2 className="text-2xl font-medium font-serif text-royal-500 dark:text-white tracking-tight">
            Welcome to CommunityConnect
          </h2>
          <span className="inline-flex px-3 py-1 rounded bg-brand-100 dark:bg-brand-500/10 text-royal-500 dark:text-brand-500 text-[9px] font-black uppercase tracking-widest border border-brand-500/20">
            {isLogin ? 'Access District Workspace' : 'Scaffold Community Account'}
          </span>
        </div>

        {/* Authentication Card */}
        <Card className="border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/35 shadow-xl p-8 rounded-none border-t-4 border-brand-500 relative overflow-hidden">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Global Errors */}
            {(authError || Object.keys(errors).length > 0) && (
              <div className="p-3.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-2 text-left">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{authError || 'Validation failed. Check your fields.'}</span>
              </div>
            )}

            {!isLogin && (
              <Input
                label="Full Name"
                placeholder="e.g. Arunavo Sarkar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                className="rounded-none border-slate-200 focus:border-brand-500"
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. arunavo@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              className="rounded-none border-slate-200 focus:border-brand-500"
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              className="rounded-none border-slate-200 focus:border-brand-500"
            />

            {!isLogin && (
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
                  Account Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-none border bg-white/20 dark:bg-black/40 border-slate-200 dark:border-slate-800/80 focus:border-brand-500 focus:outline-none transition-all duration-200 text-slate-800 dark:text-slate-200 text-xs font-bold"
                >
                  <option value="Citizen">Citizen / User</option>
                  <option value="Volunteer">Volunteer</option>
                  <option value="NGO">NGO / Organization Admin</option>
                  <option value="Government">Government / Authority Admin</option>
                </select>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full py-3 bg-royal-500 text-brand-500 hover:bg-brand-500 hover:text-royal-500 font-bold text-xs tracking-wider uppercase mt-2 rounded-none transition-all duration-300">
              {isLogin ? 'Enter Workspace' : 'Sign Up Account'}
            </Button>
          </form>

          {/* Form Switcher */}
          <div className="mt-6 text-center text-xs font-bold text-slate-400 border-t border-slate-100 dark:border-slate-850 pt-4">
            {isLogin ? "First time in District? " : "Already have workspace? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrors({});
              }}
              className="text-brand-500 hover:text-brand-600 font-black focus:outline-none uppercase tracking-wider text-[10px] ml-1"
            >
              {isLogin ? 'Scaffold Credentials' : 'Sign In Now'}
            </button>
          </div>
        </Card>

        {/* Developer Quick-Login HUD */}
        <Card className="border border-brand-500/20 bg-royal-500 text-slate-350 p-6 shadow-lg text-left flex flex-col gap-3 rounded-none">
          <div className="flex items-center gap-1.5 pb-2 border-b border-brand-500/10">
            <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-500">
              Tester Sandbox HUD (Instant Access)
            </span>
          </div>

          <div className="text-[10px] leading-relaxed text-slate-300 font-semibold mb-1">
            Skip setup! Bypass credentials and load custom profiles with pre-seeded metrics inside each workspace.
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleDeveloperMock('Citizen')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded border border-brand-500/20 text-brand-500 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              Demo Citizen
            </button>
            <button
              onClick={() => handleDeveloperMock('Volunteer')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded border border-brand-500/20 text-brand-500 transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              Demo Volunteer
            </button>
            <button
              onClick={() => handleDeveloperMock('NGO')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded border border-brand-500/20 text-brand-500 transition-colors"
            >
              <Landmark className="w-3.5 h-3.5" />
              Demo NGO
            </button>
            <button
              onClick={() => handleDeveloperMock('Government')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded border border-brand-500/20 text-brand-500 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              Demo Gov Admin
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginRegister;
