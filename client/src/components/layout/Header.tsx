import { Gamepad2, PlusCircle } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

const headerStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-panel)",
  padding: "1rem 2rem",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderBottom: "1px solid var(--bg-surface)",
};

const navStyles: React.CSSProperties = {
  display: "flex",
  gap: "1.5rem",
};

const logoStyles: React.CSSProperties = {
  color: "var(--text-main)",
  textDecoration: "none",
  fontSize: "1.5rem",
  fontWeight: "bold",
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const linkStyles: React.CSSProperties = {
  color: "var(--primary)",
  textDecoration: "none",
  fontSize: "1rem",
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

export const Header = () => {
  return (
    <header style={headerStyles}>
      <Link to="/" style={logoStyles}>
        <Gamepad2 size={28} />
        <span>AR-Quest</span>
      </Link>
      <nav style={navStyles}>
        <Link to="/create" style={linkStyles}>
          <PlusCircle size={20} />
          Create Quest
        </Link>
      </nav>
    </header>
  );
};
