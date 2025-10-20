import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
  onKeyUp?: (e: React.KeyboardEvent<HTMLSelectElement>) => void;
}

const Select: React.FC<SelectProps> = ({ label, id, error, children, onKeyUp, ...props }) => {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">
        {label}
      </label>
      <select
        id={id}
        className={`w-full px-4 py-2 bg-black/30 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white transition duration-150 ease-in-out appearance-none bg-no-repeat bg-right pr-8 [background-image:url("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20fill='none'%20viewBox='0%200%2020%2020'%3e%3cpath%20stroke='%23E5E7EB'%20stroke-linecap='round'%20stroke-linejoin='round'%20stroke-width='1.5'%20d='M6%208l4%204%204-4'/%3e%3c/svg%3e")] ${
          error ? 'border-red-500' : 'border-white/20'
        }`}
        onKeyUp={onKeyUp}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
};

export default Select;