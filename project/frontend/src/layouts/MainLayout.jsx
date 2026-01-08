import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import './MainLayout.css';

const MainLayout = () => {
  return (
    <div className="main-layout">
      <header className="main-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <span className="logo-icon">🚀</span>
              <span className="logo-text">ShopyFlow</span>
            </Link>
            <nav className="nav">
              <Link to="/#features" className="nav-link">Features</Link>
              <Link to="/#pricing" className="nav-link">Pricing</Link>
              <Link to="/admin/analytics" className="nav-link btn-nav">
                Dashboard →
              </Link>
            </nav>
          </div>
        </div>
      </header>
      
      <main className="main-content">
        <Outlet />
      </main>
      
      <footer className="main-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>ShopyFlow</h4>
              <p>Marketing automation made simple.</p>
            </div>
            <div className="footer-section">
              <h5>Product</h5>
              <Link to="/#features">Features</Link>
              <Link to="/#pricing">Pricing</Link>
              <Link to="/admin/analytics">Dashboard</Link>
            </div>
            <div className="footer-section">
              <h5>Company</h5>
              <a href="#about">About</a>
              <a href="#contact">Contact</a>
              <a href="#support">Support</a>
            </div>
            <div className="footer-section">
              <h5>Legal</h5>
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 ShopyFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
