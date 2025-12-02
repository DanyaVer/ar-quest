import React from "react";
import { Header } from "./Header";

const wrapperStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minHeight: "100vh",
  backgroundColor: "var(--bg-dark)",
  color: "var(--text-main)",
};

const mainStyles: React.CSSProperties = {
  flex: 1,
  padding: "2rem 1rem",
};

interface PageWrapperProps {
  children: React.ReactNode;
}

export const PageWrapper = ({ children }: PageWrapperProps) => {
  return (
    <div style={wrapperStyles}>
      <Header />
      <main style={mainStyles}>{children}</main>
    </div>
  );
};
