import React from 'react';

const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-dark-900">
      <div className="relative">
        <div className={`${sizeClasses[size]} border-4 border-dark-600 border-t-primary-500 rounded-full animate-spin`}></div>
        <div className={`${sizeClasses[size]} border-4 border-transparent border-t-accent-500 rounded-full animate-spin absolute top-0 left-0`} style={{ animationDelay: '0.5s', animationDuration: '1.5s' }}></div>
      </div>
      <p className="mt-4 text-gray-400 animate-pulse">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
