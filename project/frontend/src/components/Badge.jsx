import React from 'react';
import './Badge.css';

const Badge = ({ children, variant = 'secondary', size = 'md', className = '' }) => {
  return (
    <span className={`badge-component badge-${variant} badge-${size} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
