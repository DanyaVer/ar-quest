import { PlayCircle } from "lucide-react";
import React from "react";
import { Button } from "../../../components/ui/Button";

interface PlayerStartScreenProps {
  title: string;
  description: string;
  onStart: () => void;
}

const containerStyles: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100dvh",
  backgroundColor: "var(--bg-dark)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 100,
  padding: "2rem",
  textAlign: "center",
  // A subtle gradient background
  backgroundImage:
    "radial-gradient(circle at center, var(--bg-panel) 0%, var(--bg-dark) 100%)",
};

const contentStyles: React.CSSProperties = {
  maxWidth: "500px",
  width: "100%",
  animation: "fadeIn 1s ease-out",
};

const titleStyles: React.CSSProperties = {
  fontSize: "2.5rem",
  marginBottom: "1.5rem",
  fontWeight: 800,
  background: "linear-gradient(45deg, var(--primary), var(--secondary))",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  lineHeight: 1.2,
};

const descStyles: React.CSSProperties = {
  fontSize: "1.1rem",
  lineHeight: 1.6,
  color: "var(--text-main)",
  marginBottom: "3rem",
};

export const PlayerStartScreen = ({
  title,
  description,
  onStart,
}: PlayerStartScreenProps) => {
  return (
    <div style={containerStyles}>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      <div style={contentStyles}>
        <h1 style={titleStyles}>{title || "AR Quest"}</h1>

        <p style={descStyles}>
          {description || "Are you ready to begin your adventure?"}
        </p>

        <Button
          onClick={onStart}
          style={{ width: "100%", padding: "16px", fontSize: "1.2rem" }}
          icon={<PlayCircle size={24} />}
        >
          Start Adventure
        </Button>

        <p
          style={{
            marginTop: "1rem",
            color: "var(--text-muted)",
            fontSize: "0.8rem",
          }}
        >
          *Requires Camera Access
        </p>
      </div>
    </div>
  );
};
