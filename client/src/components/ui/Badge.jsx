import React from 'react';

export const Badge = ({
  children,
  type = 'info', // 'info' | 'success' | 'warning' | 'danger' | 'critical' | 'brand'
  className = '',
  ...props
}) => {
  const baseStyles = 'px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1 border';

  const types = {
    info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    critical: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    brand: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20 shadow-neon-royal'
  };

  return (
    <span
      className={`${baseStyles} ${types[type]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
