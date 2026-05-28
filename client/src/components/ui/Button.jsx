import React from 'react';

export const Button = ({
  children,
  className = '',
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'success' | 'ghost'
  loading = false,
  disabled = false,
  ...props
}) => {
  const baseStyles = 'px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 ease-out flex items-center justify-center gap-2 outline-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-gradient-to-r from-brand-600 to-royal-500 text-white shadow-neon-royal hover:shadow-royal-500/50 hover:brightness-105',
    secondary: 'bg-white/10 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 border border-white/20 dark:border-slate-800/80 hover:bg-white/20 dark:hover:bg-slate-800/40',
    danger: 'bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 hover:brightness-105',
    success: 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-neon-emerald hover:shadow-emerald-500/50 hover:brightness-105',
    ghost: 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
