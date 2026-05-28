import React from 'react';

export const Loader = ({ fullPage = false }) => {
  const element = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-brand-500/10 dark:border-brand-500/5"></div>
        <div className="absolute inset-0 rounded-full border-4 border-t-brand-500 border-r-brand-500/30 animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-4 border-royal-500/10 border-b-royal-500 animate-spin-reverse opacity-75"></div>
      </div>
      <p className="text-xs uppercase tracking-widest font-semibold text-slate-500 dark:text-slate-400 animate-pulse">
        Connecting Community...
      </p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/70 dark:bg-slate-950/75 backdrop-blur-md">
        {element}
      </div>
    );
  }

  return element;
};

export default Loader;
