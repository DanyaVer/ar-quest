import React, {
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
} from "react";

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
  onMouseEnter,
  onMouseLeave,
  type,
  ...props
}: ButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);

  let variantStyles: React.CSSProperties = {};

  switch (variant) {
    case "primary":
      variantStyles = {
        backgroundColor: isHovered ? "var(--primary-hover)" : "var(--primary)",
        color: "white",
      };
      break;
    case "secondary":
      variantStyles = {
        backgroundColor: isHovered
          ? "var(--secondary-hover)"
          : "var(--secondary)",
        color: "white",
      };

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

  const handleMouseEnter = (e: MouseEvent<HTMLButtonElement>) => {
    setIsHovered(true);
    onMouseEnter?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLButtonElement>) => {
    setIsHovered(false);
    onMouseLeave?.(e);
  };

  return (
    <button
      type={type ?? "button"}
      style={{ ...baseStyles, ...variantStyles, ...style }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {icon && <span style={{ display: "flex" }}>{icon}</span>}
      {children}
    </button>
  );
};
