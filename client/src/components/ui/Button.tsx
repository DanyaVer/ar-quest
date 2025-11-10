import React, { type ButtonHTMLAttributes } from 'react';

const buttonStyles: React.CSSProperties = {
  padding: '10px 20px',
  border: '1px solid transparent',
  borderRadius: '8px',
  fontSize: '1rem',
  fontWeight: 500,
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'border-color 0.25s',
};

const primaryStyles: React.CSSProperties = {
  ...buttonStyles,
  backgroundColor: '#1a64d6',
  color: 'white',
};

const secondaryStyles: React.CSSProperties = {
  ...buttonStyles,
  backgroundColor: '#3a3a3a',
  color: 'white',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = ({ variant = 'primary', children, ...props }: ButtonProps) => {
  const styles = variant === 'primary' ? primaryStyles : secondaryStyles;
  return (
    <button style={styles} {...props}>
      {children}
    </button>
  );
};