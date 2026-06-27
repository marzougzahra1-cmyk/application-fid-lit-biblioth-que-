import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[#1E3A8A] text-white hover:bg-[#1e40af] active:bg-[#1e3a70] shadow-sm',
    secondary: 'bg-[#3B82F6] text-white hover:bg-[#2563eb] active:bg-[#1d4ed8] shadow-sm',
    danger: 'bg-[#EF4444] text-white hover:bg-[#dc2626] active:bg-[#b91c1c] shadow-sm',
    outline: 'border-2 border-[#E5E7EB] bg-white text-[#1F2937] hover:bg-[#F3F4F6] active:bg-[#E5E7EB]'
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
