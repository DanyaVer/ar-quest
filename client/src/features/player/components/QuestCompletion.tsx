import React from "react";
import { Button } from "../../../components/ui/Button";

interface QuestCompletionProps {
  questTitle: string;
  outroText?: string;
  totalSteps: number;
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
  backgroundImage:
    "radial-gradient(circle at center, var(--bg-surface) 0%, var(--bg-dark) 100%)",
};

const cardStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-panel)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "20px",
  padding: "2.5rem",
  width: "100%",
  maxWidth: "400px",
  backdropFilter: "blur(10px)",
  boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
  animation: "fadeInUp 0.8s ease-out",
};

const titleStyles: React.CSSProperties = {
  fontSize: "2rem",
  margin: "0 0 0.5rem 0",
  background: "linear-gradient(45deg, var(--primary), var(--secondary))",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  fontWeight: "bold",
};

const subTitleStyles: React.CSSProperties = {
  color: "var(--text-muted)",
  marginTop: 0,
  fontSize: "1rem",
  textTransform: "uppercase",
  letterSpacing: "2px",
};

const statStyles: React.CSSProperties = {
  margin: "2rem 0",
  fontSize: "1.2rem",
  color: "var(--text-main)",
};

export const QuestCompletion = ({
  questTitle,
  outroText,
  totalSteps,
}: QuestCompletionProps) => {
  return (
    <div style={containerStyles}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
      `}</style>

      <div
        style={{
          fontSize: "4rem",
          marginBottom: "1rem",
          animation: "float 3s ease-in-out infinite",
        }}
      >
        🏆
      </div>

      <div style={cardStyles}>
        <h1 style={titleStyles}>Congratulations!</h1>
        <p style={subTitleStyles}>Quest Complete</p>

        <div
          style={{
            width: "100%",
            height: "1px",
            background: "var(--accent-soft)",
            margin: "1.5rem 0",
          }}
        />

        <h3 style={{ color: "var(--text-main)", margin: "0 0 1rem 0" }}>
          {questTitle}
        </h3>

        <div style={statStyles}>
          You conquered all <strong>{totalSteps}</strong> steps.
        </div>

        {/* Render Custom Outro Text */}
        <p
          style={{
            color: "var(--text-muted)",
            marginBottom: "2rem",
            lineHeight: 1.5,
          }}
        >
          {outroText || "You have successfully conquered all steps."}
        </p>

        <Button
          onClick={() => (window.location.href = "/")}
          style={{ width: "100%", padding: "12px", fontSize: "1.1rem" }}
        >
          Back to Home
        </Button>
      </div>
    </div>
  );
};
