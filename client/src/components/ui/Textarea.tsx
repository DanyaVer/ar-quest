import React, { type TextareaHTMLAttributes } from 'react';

const textareaStyles: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  backgroundColor: '#2a2a2a',
  border: '1px solid #444',
  borderRadius: '6px',
  color: 'white',
  fontSize: '1rem',
  minHeight: '80px',
  boxSizing: 'border-box',
  resize: 'vertical',
};

export const Textarea = (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  return <textarea style={textareaStyles} {...props} />;
};