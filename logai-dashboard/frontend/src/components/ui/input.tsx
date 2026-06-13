import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-all duration-200 shadow-sm disabled:bg-slate-50 disabled:opacity-75 ${
            error ? 'border-red-500 focus:border-red-500 focus:ring-red-50' : ''
          } ${className}`}
          {...props}
        />
        {error && <span className="block mt-1 text-xs text-red-500">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
