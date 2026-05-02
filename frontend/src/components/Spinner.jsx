import React from 'react';

// simple loading spinner - nothing fancy
const Spinner = ({ size = 'md' }) => {
  const sizeClass =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-12 w-12' : 'h-8 w-8';

  return (
    <div
      className={`animate-spin rounded-full border-4 border-gray-200 border-t-blue-600 ${sizeClass}`}
    />
  );
};

export default Spinner;