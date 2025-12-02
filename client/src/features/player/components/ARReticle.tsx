import React from "react";

interface ARReticleProps {
  status: "scanning" | "detected";
  label?: string; // Optional text to show below reticle
}

const containerStyles: React.CSSProperties = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "250px", // Hit area size
  height: "250px",
  pointerEvents: "none", // Let clicks pass through
  zIndex: 10,
  transition: "all 0.3s ease-out",
};

const cornerBaseStyles: React.CSSProperties = {
  position: "absolute",
  width: "30px",
  height: "30px",
  borderColor: "white",
  borderStyle: "solid",
  transition: "all 0.3s ease-out",
};

const labelStyles: React.CSSProperties = {
  position: "absolute",
  bottom: "-40px",
  width: "100%",
  textAlign: "center",
  color: "white",
  textTransform: "uppercase",
  letterSpacing: "2px",
  fontSize: "0.9rem",
  textShadow: "0 2px 4px rgba(0,0,0,0.8)",
  fontWeight: "bold",
};

export const ARReticle = ({ status, label }: ARReticleProps) => {
  const isDetected = status === "detected";
  const color = isDetected ? "var(--success)" : "rgba(255, 255, 255, 0.8)";

  // When detected, shrink slightly and thicken border
  const containerTransform = isDetected
    ? "translate(-50%, -50%) scale(0.9)"
    : "translate(-50%, -50%) scale(1)";

  return (
    <div style={{ ...containerStyles, transform: containerTransform }}>
      {/* CSS Animations */}
      <style>{`
        @keyframes pulse-border {
          0% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 0.5; transform: scale(1); }
        }
      `}</style>

      {/* Top Left */}
      <div
        style={{
          ...cornerBaseStyles,
          top: 0,
          left: 0,
          borderWidth: "3px 0 0 3px",
          borderColor: color,
        }}
      />

      {/* Top Right */}
      <div
        style={{
          ...cornerBaseStyles,
          top: 0,
          right: 0,
          borderWidth: "3px 3px 0 0",
          borderColor: color,
        }}
      />

      {/* Bottom Left */}
      <div
        style={{
          ...cornerBaseStyles,
          bottom: 0,
          left: 0,
          borderWidth: "0 0 3px 3px",
          borderColor: color,
        }}
      />

      {/* Bottom Right */}
      <div
        style={{
          ...cornerBaseStyles,
          bottom: 0,
          right: 0,
          borderWidth: "0 3px 3px 0",
          borderColor: color,
        }}
      />

      {/* Center Dot (only when scanning to help aim) */}
      {!isDetected && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "4px",
            height: "4px",
            background: "var(--accent-soft)",
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
            opacity: 0.7,
          }}
        />
      )}

      {/* Status Label */}
      <div
        style={{
          ...labelStyles,
          color: isDetected ? "var(--success)" : "var(--accent-soft)",
        }}
      >
        {isDetected ? "TARGET LOCKED" : label || "SCANNING..."}
      </div>

      {/* Scanning Scanline Effect */}
      {!isDetected && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "2px",
            background: "rgba(179, 193, 255, 0.6)", // based on --accent-soft
            boxShadow: "0 0 4px var(--accent-soft)",
            animation: "scan 2s linear infinite",
          }}
        >
          <style>{`
            @keyframes scan {
              0% { top: 0%; opacity: 0; }
              10% { opacity: 1; }
              90% { opacity: 1; }
              100% { top: 100%; opacity: 0; }
            }
          `}</style>
        </div>
      )}
    </div>
  );
};
