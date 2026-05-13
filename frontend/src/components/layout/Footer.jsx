import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-left">
            <Link to="/" className="logo">OmniCharge</Link>
            <span>© 2026. All rights reserved.</span>
          </div>
          
          <div className="footer-right">
            <div className="footer-credit">
              Designed & Developed by <span>Poornima</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
