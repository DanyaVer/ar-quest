import { BrainCircuit, Scan, Trophy } from "lucide-react";
import React from "react";
import { Button } from "../../../components/ui/Button";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const modalOverlayStyles: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0, 0, 0, 0.85)",
  backdropFilter: "blur(5px)",
  zIndex: 300,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "1rem",
};

const modalContentStyles: React.CSSProperties = {
  width: "100%",
  maxWidth: "400px",
  backgroundColor: "#1a1a1a",
  borderRadius: "20px",
  padding: "2rem",
  border: "1px solid #444",
  textAlign: "center",
  animation: "zoomIn 0.2s ease-out",
};

const stepStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  marginBottom: "2rem",
};

const iconCircleStyles: React.CSSProperties = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  backgroundColor: "rgba(26, 100, 214, 0.2)",
  color: "#1a64d6",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  marginBottom: "1rem",
};

export const HelpModal = ({ isOpen, onClose }: HelpModalProps) => {
  if (!isOpen) return null;

  return (
    <div style={modalOverlayStyles} onClick={onClose}>
      <style>{`@keyframes zoomIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>

      <div style={modalContentStyles} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0, marginBottom: "2rem" }}>How to Play</h2>

        <div style={stepStyles}>
          <div style={iconCircleStyles}>
            <Scan size={32} />
          </div>
          <h3 style={{ margin: "0 0 0.5rem 0" }}>1. Find & Scan</h3>
          <p style={{ margin: 0, color: "#aaa", fontSize: "0.9rem" }}>
            Look for the object described in the text. Point your camera at it
            to trigger the next step.
          </p>
        </div>

        <div style={stepStyles}>
          <div style={iconCircleStyles}>
            <BrainCircuit size={32} />
          </div>
          <h3 style={{ margin: "0 0 0.5rem 0" }}>2. Solve Puzzles</h3>
          <p style={{ margin: 0, color: "#aaa", fontSize: "0.9rem" }}>
            Answer the question or enter the code. Use hints if you get stuck!
          </p>
        </div>

        <div style={stepStyles}>
          <div
            style={{
              ...iconCircleStyles,
              backgroundColor: "rgba(40, 167, 69, 0.2)",
              color: "#28a745",
            }}
          >
            <Trophy size={32} />
          </div>
          <h3 style={{ margin: "0 0 0.5rem 0" }}>3. Complete the Quest</h3>
          <p style={{ margin: 0, color: "#aaa", fontSize: "0.9rem" }}>
            Finish all steps to unlock the victory screen.
          </p>
        </div>

        <Button onClick={onClose} style={{ width: "100%" }}>
          Got it!
        </Button>
      </div>
    </div>
  );
};
