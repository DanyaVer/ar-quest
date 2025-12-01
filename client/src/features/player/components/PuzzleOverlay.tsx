import { Lightbulb } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";

interface TaskData {
  type: "wordlock" | "multiple-choice" | "code" | "none";
  prompt?: string;
  solution?: string;
  options?: string[];
  correctIndex?: number;
  codeLength?: number;
}

interface PuzzleOverlayProps {
  task: TaskData;
  hints?: string[];
  isIncorrect: boolean;
  onSolve: (answer: string) => void; // Can return string (word/code) or number (index)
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

const shakeAnimation = `
  @keyframes shake {
    10%, 90% { transform: translate(-50%, -50%) translate3d(-1px, 0, 0); }
    20%, 80% { transform: translate(-50%, -50%) translate3d(2px, 0, 0); }
    30%, 50%, 70% { transform: translate(-50%, -50%) translate3d(-4px, 0, 0); }
    40%, 60% { transform: translate(-50%, -50%) translate3d(4px, 0, 0); }
  }
`;

const promptStyles: React.CSSProperties = {
  fontSize: "1.3rem",
  marginBottom: "1.5rem",
  fontWeight: 500,
  lineHeight: 1.4,
};

const errorTextStyles: React.CSSProperties = {
  color: "#ff8a8a",
  marginTop: "1rem",
  fontWeight: "bold",
};

export const PuzzleOverlay = ({
  task,
  hints = [],
  isIncorrect,
  onSolve,
}: PuzzleOverlayProps) => {
  const [answer, setAnswer] = useState("");
  const [shake, setShake] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0); // Track how many hints are shown

  // For Code Input
  const [codeDigits, setCodeDigits] = useState<string[]>(
    new Array(task.codeLength || 4).fill("")
  );
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Trigger shake animation when isIncorrect becomes true
  useEffect(() => {
    if (isIncorrect) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 500); // Animation duration
      return () => clearTimeout(timer);
    }
  }, [isIncorrect]);

  // --- Handlers ---

  const handleWordlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) onSolve(answer.trim());
  };

  const handleMCQSelect = (index: number) => {
    onSolve(index.toString()); // Send the index of the selected option
  };

  const handleCodeChange = (index: number, val: string) => {
    const newDigits = [...codeDigits];
    newDigits[index] = val.slice(-1); // Only take last char
    setCodeDigits(newDigits);

    // Auto-focus next input
    if (val && index < (task.codeLength || 4) - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSolve(codeDigits.join(""));
  };

  const dynamicStyles = {
    ...overlayStyles,
    animation: shake ? "shake 0.5s" : "none",
  };

  return (
    <div style={dynamicStyles}>
      <style>{shakeAnimation}</style>

      <p style={promptStyles}>{task.prompt}</p>

      {/* --- RENDER BASED ON TYPE --- */}

      {/* 1. WORDLOCK */}
      {task.type === "wordlock" && (
        <form
          onSubmit={handleWordlockSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <Input
            autoFocus
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type answer..."
          />
          <Button type="submit">Submit</Button>
        </form>
      )}

      {/* 2. MULTIPLE CHOICE */}
      {task.type === "multiple-choice" && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}
        >
          {task.options?.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleMCQSelect(i)}
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #444",
                background: "rgba(255,255,255,0.1)",
                color: "white",
                fontSize: "1rem",
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.2s",
              }}
            >
              <span
                style={{
                  fontWeight: "bold",
                  marginRight: "10px",
                  color: "#1a64d6",
                }}
              >
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* 3. CODE (SPLIT INPUT) */}
      {task.type === "code" && (
        <form
          onSubmit={handleCodeSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          <div
            style={{ display: "flex", justifyContent: "center", gap: "0.5rem" }}
          >
            {codeDigits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                value={digit}
                onChange={(e) => handleCodeChange(i, e.target.value)}
                maxLength={1}
                style={{
                  width: "40px",
                  height: "50px",
                  fontSize: "1.5rem",
                  textAlign: "center",
                  borderRadius: "8px",
                  border: "1px solid #555",
                  background: "#222",
                  color: "white",
                }}
                inputMode="text" // or numeric if code is digits only
              />
            ))}
          </div>
          <Button type="submit">Submit Code</Button>
        </form>
      )}

      {hints.length > 0 && (
        <div
          style={{
            marginTop: "1.5rem",
            borderTop: "1px solid #444",
            paddingTop: "1rem",
          }}
        >
          {/* Show revealed hints */}
          {hints.slice(0, hintsRevealed).map((hint, i) => (
            <div
              key={i}
              style={{
                background: "rgba(255, 193, 7, 0.1)",
                border: "1px solid rgba(255, 193, 7, 0.3)",
                padding: "10px",
                borderRadius: "8px",
                marginBottom: "8px",
                fontSize: "0.9rem",
                color: "#ffd700",
                textAlign: "left",
              }}
            >
              <strong>Hint {i + 1}:</strong> {hint}
            </div>
          ))}

          {/* Hint Button */}
          {hintsRevealed < hints.length && (
            <button
              type="button"
              onClick={() => setHintsRevealed((prev) => prev + 1)}
              style={{
                background: "none",
                border: "none",
                color: "#888",
                cursor: "pointer",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                gap: "5px",
                margin: "0 auto",
                marginTop: "5px",
              }}
            >
              <Lightbulb size={16} color="#ffd700" />
              {hintsRevealed === 0 ? "Need a hint?" : "Show next hint"}
            </button>
          )}
        </div>
      )}

      {isIncorrect && (
        <p style={errorTextStyles}>Incorrect answer. Try again.</p>
      )}
    </div>
  );
};
