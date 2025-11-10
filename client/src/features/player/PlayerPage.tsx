import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuestById, type IQuestData } from "../../api/questApi";
import {
  getSessionById,
  updateSessionProgress,
  type ISessionData,
} from "../../api/sessionApi";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { ARScene } from "./components/ARScene";
import { PlayerErrorDisplay } from "./components/PlayerErrorDisplay";
import { PuzzleOverlay } from "./components/PuzzleOverlay";
import { useSessionSync } from "./hooks/useSessionSync";

const playerPageStyles: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  position: "relative",
  overflow: "hidden",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#000",
};
const statusIndicatorStyles: React.CSSProperties = {
  position: "absolute",
  top: "20px",
  width: "calc(100% - 70px)",
  left: "20px",
  textAlign: "center",
  color: "white",
  backgroundColor: "rgba(0,0,0,0.6)",
  padding: "15px",
  borderRadius: "12px",
  fontSize: "1.2rem",
  fontWeight: "bold",
  border: "2px solid white",
  transition: "background-color 0.3s, border-color 0.3s",
  zIndex: 10,
};
const errorStyles: React.CSSProperties = {
  color: "#dc3545",
  backgroundColor: "rgba(220, 53, 69, 0.1)",
  padding: "1rem",
  borderRadius: "8px",
};

export const PlayerPage = () => {
  const { sessionId } = useParams<{ sessionId: string }>();

  const [session, setSession] = useState<ISessionData | null>(null);
  const [quest, setQuest] = useState<IQuestData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTargetVisible, setIsTargetVisible] = useState(false);
  const [isIncorrectAnswer, setIsIncorrectAnswer] = useState(false);
  const [isQuestComplete, setIsQuestComplete] = useState(false);

  // --- WebSocket Integration ---

  // Define the callback for updating session state, wrapped in useCallback for stability
  const handleRemoteProgressUpdate = useCallback(
    (updatedSession: ISessionData) => {
      setSession(updatedSession);
    },
    []
  );

  // Use the custom hook to connect and listen for updates
  useSessionSync(sessionId ?? null, handleRemoteProgressUpdate);

  // --- Data Fetching and Logic ---
  useEffect(() => {
    // ... (data fetching logic is the same)
    if (!sessionId) {
      setError("No Session ID provided.");
      setIsLoading(false);
      return;
    }
    const fetchGameData = async () => {
      try {
        setIsLoading(true);
        const sessionData = await getSessionById(sessionId);
        setSession(sessionData);
        const questData = await getQuestById(sessionData.questId);
        setQuest(questData);
        setError(null);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGameData();
  }, [sessionId]);

  const currentStepData = quest?.steps.find(
    (step) => step.stepId === session?.currentStep
  );

  const handleSolvePuzzle = async (answer: string) => {
    if (!sessionId || !currentStepData || !quest || !session) return;

    // 1. Validate the answer (case-insensitive)
    const isCorrect =
      answer.toLowerCase() === currentStepData.task.solution?.toLowerCase();

    if (!isCorrect) {
      setIsIncorrectAnswer(true);
      setTimeout(() => setIsIncorrectAnswer(false), 1500); // Reset after a delay
      return;
    }

    // 2. Check if this is the last step
    const nextStepId = session.currentStep + 1;
    if (nextStepId > quest.steps.length) {
      // For the player who solved it, just set local state.
      // The broadcast will handle updating other players.
      setIsQuestComplete(true);
      return;
    }

    // 3. Update progress on the server
    try {
      const newProgress = {
        currentStep: nextStepId,
        unlockedSteps: [...session.unlockedSteps, nextStepId],
      };
      await updateSessionProgress(sessionId, newProgress);

      // 4. Update local state to trigger re-render and load next step
      // Other players will be updated by the WebSocket broadcast.
      if (nextStepId <= quest.steps.length) {
        setSession((prev) => (prev ? { ...prev, ...newProgress } : null));
        setIsTargetVisible(false);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleTargetFound = () => setIsTargetVisible(true);
  const handleTargetLost = () => setIsTargetVisible(false);

  // --- RENDER LOGIC ---

  if (isLoading)
    return (
      <div style={playerPageStyles}>
        <Loader />
      </div>
    );
  if (error) {
    return (
      <PlayerErrorDisplay
        pageStyles={playerPageStyles}
        errorStyles={errorStyles}
        error={error}
      />
    );
  }

  if (isQuestComplete) {
    return (
      <div
        style={{ ...playerPageStyles, flexDirection: "column", gap: "1rem" }}
      >
        <h1>Congratulations!</h1>
        <p>You have completed the quest: {quest?.title}</p>
        <Button onClick={() => (window.location.href = "/")}>
          Back to Home
        </Button>
      </div>
    );
  }

  const targetUrl = currentStepData?.trigger.targetUrl;
  if (!quest || !session || !targetUrl || !currentStepData) {
    return (
      <PlayerErrorDisplay
        pageStyles={playerPageStyles}
        errorStyles={errorStyles}
        error="Could not load quest data for the current step. The quest may be misconfigured or the session is out of sync."
      />
    );
  }

  const indicatorText = isTargetVisible
    ? `✅ Target for Step ${session.currentStep} Detected!`
    : `SCANNING: Find the target for Step ${session.currentStep}...`;

  return (
    <div style={playerPageStyles}>
      <ARScene
        imageTargetSrc={targetUrl}
        onTargetFound={handleTargetFound}
        onTargetLost={handleTargetLost}
      />

      {/* Hide the status indicator if the puzzle is visible to reduce clutter */}
      {!isTargetVisible && (
        <div style={statusIndicatorStyles}>{indicatorText}</div>
      )}

      {/* Conditionally render the puzzle overlay */}
      {isTargetVisible && (
        <PuzzleOverlay
          task={currentStepData.task}
          isIncorrect={isIncorrectAnswer}
          onSolve={handleSolvePuzzle}
        />
      )}
    </div>
  );
};
