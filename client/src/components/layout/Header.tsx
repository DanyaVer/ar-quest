import { Link } from 'react-router-dom';
import React from 'react';

const headerStyles: React.CSSProperties = {
  backgroundColor: '#1a1a1a',
  padding: '1rem 2rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid #333',
};

const navStyles: React.CSSProperties = {
  display: 'flex',
  gap: '1.5rem',
};

const linkStyles: React.CSSProperties = {
  color: 'white',
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: 500,
};

const logoStyles: React.CSSProperties = {
  ...linkStyles,
  fontSize: '1.5rem',
  fontWeight: 'bold',
};

export const Header = () => {
  return (
    <header style={headerStyles}>
      <Link to="/" style={logoStyles}>
        AR-Quest
      </Link>
      <nav style={navStyles}>
        <Link to="/create" style={linkStyles}>
          Create Quest
        </Link>
      </nav>
    </header>
  );
};