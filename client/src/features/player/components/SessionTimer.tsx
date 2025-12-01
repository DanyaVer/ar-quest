import { Timer } from "lucide-react";
import React, { useEffect, useState } from "react";

interface SessionTimerProps {
  startTime: string;
  isComplete?: boolean; // Stop timer if complete
}

const timerStyles: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  background: "rgba(0, 0, 0, 0.6)",
  border: "1px solid rgba(255, 255, 255, 0.3)",
  borderRadius: "20px",
  padding: "6px 12px",
  color: "white",
  fontWeight: "bold",
  fontSize: "0.9rem",
  backdropFilter: "blur(4px)",
  fontVariantNumeric: "tabular-nums", // Prevents jitter by making numbers same width
};

export const SessionTimer = ({
  startTime,
  isComplete = false,
}: SessionTimerProps) => {
  const [elapsed, setElapsed] = useState("00:00");

  useEffect(() => {
    const start = new Date(startTime).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      const fmt = (n: number) => n.toString().padStart(2, "0");

      if (hours > 0) {
        setElapsed(`${hours}:${fmt(minutes)}:${fmt(seconds)}`);
      } else {
        setElapsed(`${fmt(minutes)}:${fmt(seconds)}`);
      }
    };

    // Update immediately
    updateTimer();

    // If complete, don't set interval (just show final static time)
    if (isComplete) return;

    const intervalId = setInterval(updateTimer, 1000);

    return () => clearInterval(intervalId);
  }, [startTime, isComplete]);

  return (
    <div style={timerStyles}>
      <Timer size={16} />
      <span>{elapsed}</span>
    </div>
  );
};
