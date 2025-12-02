import React from "react";
import type { IQuestData } from "../../../api/questApi";
import type { ISessionData } from "../../../api/sessionApi";
import { Button } from "../../../components/ui/Button";

interface StepHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: IQuestData;
  session: ISessionData;
}

const modalOverlayStyles: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0, 0, 0, 0.85)",
  backdropFilter: "blur(5px)",
  zIndex: 100, // Topmost layer
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end", // Bottom sheet on mobile
};

const modalContentStyles: React.CSSProperties = {
  width: "100%",
  maxWidth: "600px",
  height: "85dvh",
  backgroundColor: "var(--bg-panel)",
  borderTopLeftRadius: "20px",
  borderTopRightRadius: "20px",
  padding: "2rem",
  display: "flex",
  flexDirection: "column",
  boxShadow: "0 -10px 40px rgba(0,0,0,0.18)",
  border: "1px solid rgba(0,0,0,0.06)",
  animation: "slideUp 0.3s ease-out",
};

const scrollContainerStyles: React.CSSProperties = {
  flex: 1,
  overflowY: "auto",
  marginTop: "1rem",
  paddingRight: "0.5rem", // Space for scrollbar
};

const stepCardStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-surface)",
  border: "1px solid rgba(0,0,0,0.06)",
  borderRadius: "12px",
  padding: "1rem",
  marginBottom: "1rem",
};

const stepTitleStyles: React.CSSProperties = {
  margin: "0 0 0.5rem 0",
  color: "var(--primary)",
  fontSize: "1.1rem",
};

const labelStyles: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  fontWeight: "bold",
  display: "block",
  marginTop: "0.5rem",
};

export const StepHistoryModal = ({
  isOpen,
  onClose,
  quest,
  session,
}: StepHistoryModalProps) => {
  if (!isOpen) return null;

  // Filter only steps that have been unlocked
  const completedSteps = quest.steps.filter(
    (step) =>
      session.unlockedSteps.includes(step.stepId) &&
      step.stepId !== session.currentStep
  );

  return (
    <div style={modalOverlayStyles} onClick={onClose}>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>

      <div style={modalContentStyles} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Adventure Log</h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontSize: "1.5rem",
              cursor: "pointer",
              padding: "5px",
            }}
          >
            ✕
          </button>
        </div>

        <div style={scrollContainerStyles}>
          {completedSteps.length === 0 ? (
            <p
              style={{
                color: "var(--text-muted)",
                textAlign: "center",
                marginTop: "2rem",
              }}
            >
              Your journey has just begun. Complete steps to see them here.
            </p>
          ) : (
            completedSteps.map((step) => (
              <div key={step.stepId} style={stepCardStyles}>
                <h3 style={stepTitleStyles}>Step {step.stepId}</h3>

                {step.task.type !== "none" && (
                  <>
                    {step.task.prompt && (
                      <>
                        <span style={labelStyles}>Puzzle</span>
                        <p style={{ margin: "0.2rem 0" }}>{step.task.prompt}</p>
                      </>
                    )}
                    {step.task.solution && (
                      <>
                        <span style={labelStyles}>Solution</span>
                        <p style={{ margin: "0.2rem 0" }}>
                          {step.task.solution}
                        </p>
                      </>
                    )}
                  </>
                )}

                <span style={labelStyles}>Reward / Clue</span>
                <p style={{ margin: "0.2rem 0", color: "var(--text-main)" }}>
                  {step.reward.content}
                </p>
              </div>
            ))
          )}
        </div>

        <div style={{ marginTop: "1rem" }}>
          <Button onClick={onClose} style={{ width: "100%" }}>
            Close Log
          </Button>
        </div>
      </div>
    </div>
  );
};
