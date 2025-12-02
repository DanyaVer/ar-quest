import React, { type TextareaHTMLAttributes } from "react";

const textareaStyles: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  backgroundColor: "var(--bg-panel)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "6px",
  color: "var(--text-main)",
  fontSize: "1rem",
  minHeight: "80px",
  boxSizing: "border-box",
  resize: "vertical",
};

export const Textarea = (
  props: TextareaHTMLAttributes<HTMLTextAreaElement>
) => {
  return <textarea style={textareaStyles} {...props} />;
};
