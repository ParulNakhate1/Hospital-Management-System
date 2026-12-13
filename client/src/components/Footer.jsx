import React from 'react';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong>CarePlus Hospital Management System</strong> — 24/7 Emergency & Patient Care
        </div>
        <div>
          Emergency Desk: Pay at Reception for Immediate Treatment | © {new Date().getFullYear()} CarePlus Hospital
        </div>
      </div>
    </footer>
  );
}

export default Footer;
