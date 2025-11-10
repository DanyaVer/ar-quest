import React, { useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";

interface TaskData {
  type: "wordlock" | "none";
  prompt: string;
  solution?: string;
}

interface PuzzleOverlayProps {
  task: TaskData;
  isIncorrect: boolean; // New prop to indicate a wrong answer
  onSolve: (answer: string) => void; // Callback to notify parent of submission
}

const overlayStyles: React.CSSProperties = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "clamp(300px, 90%, 500px)",
  backgroundColor: "rgba(26, 26, 26, 0.95)",
  border: "2px solid #555",
  borderRadius: "12px",
  padding: "2rem",
  textAlign: "center",
  color: "white",
  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
  backdropFilter: "blur(10px)",
  zIndex: 20,
  transition: "transform 0.1s ease-in-out",
};

const promptStyles: React.CSSProperties = {
  fontSize: "1.5rem",
  marginBottom: "1.5rem",
  lineHeight: 1.4,
};

const formStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
};

const errorTextStyles: React.CSSProperties = {
  color: "#ff8a8a",
  marginTop: "0.5rem",
};

export const PuzzleOverlay = ({
  task,
  isIncorrect,
  onSolve,
}: PuzzleOverlayProps) => {
  const [answer, setAnswer] = useState("");
  const [shake, setShake] = useState(false);

  // Trigger shake animation when isIncorrect becomes true
  useEffect(() => {
    if (isIncorrect) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 500); // Animation duration
      return () => clearTimeout(timer);
    }
  }, [isIncorrect]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onSolve(answer.trim());
    }
  };

  const dynamicOverlayStyles = {
    ...overlayStyles,
    transform: shake
      ? "translate(-50%, -50%) translate3d(-10px, 0, 0)"
      : "translate(-50%, -50%)",
    animation: shake ? "shake 0.5s" : "none",
  };

  return (
    <div style={dynamicOverlayStyles}>
      {/* Keyframes need to be injected */}
      <style>{`
        @keyframes shake {
          10%, 90% { transform: translate(-50%, -50%) translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate(-50%, -50%) translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate(-50%, -50%) translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate(-50%, -50%) translate3d(4px, 0, 0); }
        }
      `}</style>
      <p style={promptStyles}>{task.prompt}</p>
      <form style={formStyles} onSubmit={handleSubmit}>
        <Input
          type="text"
          placeholder="Enter your answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          autoFocus
        />
        {isIncorrect && (
          <p style={errorTextStyles}>Incorrect answer. Try again.</p>
        )}
        <Button type="submit">Submit</Button>
      </form>
    </div>
  );
};
