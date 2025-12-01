import React, { type ButtonHTMLAttributes } from "react";

const baseStyles: React.CSSProperties = {
  padding: "10px 20px",
  border: "1px solid transparent",
  borderRadius: "8px",
  fontSize: "1rem",
  fontWeight: 500,
  fontFamily: "inherit",
  cursor: "pointer",
  transition: "border-color 0.25s",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px", // Space between icon and text
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: React.ReactNode; // New prop for icons
}

export const Button = ({
  variant = "primary",
  icon,
  children,
  style,
  ...props
}: ButtonProps) => {
  let variantStyles: React.CSSProperties = {};

  switch (variant) {
    case "primary":
      variantStyles = { backgroundColor: "var(--primary)", color: "white" };
      break;
    case "secondary":
      variantStyles = { backgroundColor: "var(--secondary)", color: "white" };
      break;
    case "danger":
      variantStyles = { backgroundColor: "var(--danger)", color: "white" };
      break;
    case "ghost":
      variantStyles = {
        backgroundColor: "transparent",
        color: "var(--text-muted)",
      };
      break;
  }

  return (
    <button style={{ ...baseStyles, ...variantStyles, ...style }} {...props}>
      {icon && <span style={{ display: "flex" }}>{icon}</span>}
      {children}
    </button>
  );
};
