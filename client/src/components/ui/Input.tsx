import React, { type InputHTMLAttributes } from "react";

const inputStyles: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  backgroundColor: "var(--bg-panel)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "6px",
  color: "var(--text-main)",
  fontSize: "1rem",
  boxSizing: "border-box",
};

export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => {
  return <input style={inputStyles} {...props} />;
};
