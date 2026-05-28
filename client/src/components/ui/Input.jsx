import React from 'react';

export const Input = ({
  label,
  error,
  type = 'text',
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <div className="w-full flex flex-col gap-1.5 text-left">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1"
        >
          {label}
        </label>
      )}
      
      <input
        type={type}
        id={inputId}
        className={`
          glass-input
          ${error ? 'border-rose-500 dark:border-rose-500/80 focus:border-rose-500 focus:dark:border-rose-500' : ''}
          ${className}
        `}
        {...props}
      />
      
      {error && (
        <span className="text-xs text-rose-500 dark:text-rose-400 font-medium ml-1">
          ⚠️ {error}
        </span>
      )}
    </div>
  );
};

export default Input;
