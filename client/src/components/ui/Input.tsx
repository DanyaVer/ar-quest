import React, { type InputHTMLAttributes } from 'react';

const inputStyles: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  backgroundColor: '#2a2a2a',
  border: '1px solid #444',
  borderRadius: '6px',
  color: 'white',
  fontSize: '1rem',
  boxSizing: 'border-box',
};

export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => {
  return <input style={inputStyles} {...props} />;
};