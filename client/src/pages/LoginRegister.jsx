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
    <div className="relative min-h-[calc(100vh-4rem)] bg-white dark:bg-black text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center py-12 px-4">
      {/* Background neon elements */}
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-brand-500/10 dark:bg-brand-500/5 blur-[70px] animate-float"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-royal-500/10 dark:bg-royal-500/5 blur-[70px] animate-float animate-delay-200"></div>

      <div className="w-full max-w-md relative z-10 flex flex-col gap-6">
        {/* Logo Banner */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-royal-500 flex items-center justify-center text-white font-black text-xl shadow-neon-royal">
            CC
          </div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Welcome to CommunityConnect
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            {isLogin ? 'Access District Workspace' : 'Scaffold Community Account'}
          </p>
        </div>

        {/* Authentication Card */}
        <Card className="border border-white/40 dark:border-slate-800/60 p-8 shadow-2xl relative overflow-hidden">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Global Errors */}
            {(authError || Object.keys(errors).length > 0) && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-semibold flex items-center gap-2 text-left">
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
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. arunavo@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            {!isLogin && (
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                  Account Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="glass-input cursor-pointer"
                >
                  <option value="Citizen">Citizen / User</option>
                  <option value="Volunteer">Volunteer</option>
                  <option value="NGO">NGO / Organization Admin</option>
                  <option value="Government">Government / Authority Admin</option>
                </select>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full py-3 font-bold text-sm tracking-wider uppercase mt-2">
              {isLogin ? 'Enter Workspace' : 'Sign Up Account'}
            </Button>
          </form>

          {/* Form Switcher */}
          <div className="mt-6 text-center text-xs font-semibold text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-4">
            {isLogin ? "First time in District? " : "Already have workspace? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrors({});
              }}
              className="text-brand-500 hover:text-brand-600 font-extrabold focus:outline-none"
            >
              {isLogin ? 'Scaffold Credentials' : 'Sign In Now'}
            </button>
          </div>
        </Card>

        {/* Developer Quick-Login HUD */}
        <Card className="border border-brand-500/20 bg-brand-500/5 p-5 shadow-lg text-left flex flex-col gap-3">
          <div className="flex items-center gap-1.5 pb-2 border-b border-brand-500/10">
            <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">
              Tester Sandbox HUD (Instant Access)
            </span>
          </div>

          <div className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400 font-semibold mb-1">
            Skip setup! Bypass credentials and load custom profiles with pre-seeded metrics inside each workspace.
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleDeveloperMock('Citizen')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-extrabold uppercase bg-white/40 dark:bg-slate-900/40 rounded-xl hover:bg-white/60 dark:hover:bg-slate-900/60 border border-white/20 dark:border-slate-800/40 text-slate-700 dark:text-slate-300"
            >
              <Compass className="w-3.5 h-3.5 text-brand-500" />
              Demo Citizen
            </button>
            <button
              onClick={() => handleDeveloperMock('Volunteer')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-extrabold uppercase bg-white/40 dark:bg-slate-900/40 rounded-xl hover:bg-white/60 dark:hover:bg-slate-900/60 border border-white/20 dark:border-slate-800/40 text-slate-700 dark:text-slate-300"
            >
              <Award className="w-3.5 h-3.5 text-royal-500" />
              Demo Volunteer
            </button>
            <button
              onClick={() => handleDeveloperMock('NGO')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-extrabold uppercase bg-white/40 dark:bg-slate-900/40 rounded-xl hover:bg-white/60 dark:hover:bg-slate-900/60 border border-white/20 dark:border-slate-800/40 text-slate-700 dark:text-slate-300"
            >
              <Landmark className="w-3.5 h-3.5 text-brand-500" />
              Demo NGO
            </button>
            <button
              onClick={() => handleDeveloperMock('Government')}
              className="flex items-center gap-2 px-3 py-2 text-[10px] font-extrabold uppercase bg-white/40 dark:bg-slate-900/40 rounded-xl hover:bg-white/60 dark:hover:bg-slate-900/60 border border-white/20 dark:border-slate-800/40 text-slate-700 dark:text-slate-300"
            >
              <Shield className="w-3.5 h-3.5 text-royal-500" />
              Demo Gov Admin
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginRegister;
