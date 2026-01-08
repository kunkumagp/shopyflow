import React from 'react';
import './Card.css';

const Card = ({ title, subtitle, children, actions, className = '' }) => {
  return (
    <div className={`card-component ${className}`}>
      {(title || subtitle || actions) && (
        <div className="card-component-header">
          <div>
            {title && <h3 className="card-component-title">{title}</h3>}
            {subtitle && <p className="card-component-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="card-component-actions">{actions}</div>}
        </div>
      )}
      <div className="card-component-body">{children}</div>
    </div>
  );
};

export default Card;
