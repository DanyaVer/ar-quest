import { BookOpen, HelpCircle, RefreshCw, X } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuestById, type IQuestData } from "../../api/questApi";
import {
  getSessionById,
  updateSessionProgress,
  type ISessionData,
} from "../../api/sessionApi";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { ARReticle } from "./components/ARReticle";
import { ARScene } from "./components/ARScene";
import { HelpModal } from "./components/HelpModal";
import { PlayerErrorDisplay } from "./components/PlayerErrorDisplay";
import { PlayerStartScreen } from "./components/PlayerStartScreen";
import { PuzzleOverlay } from "./components/PuzzleOverlay";
import { QuestCompletion } from "./components/QuestCompletion";
import { SessionTimer } from "./components/SessionTimer";
import { StepHistoryModal } from "./components/StepHistoryModal";
import { useSessionSync } from "./hooks/useSessionSync";

// --- STYLES ---

// Main container: fixed, full screen, no scroll
const playerPageStyles: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100dvh", // Use dynamic viewport height
  overflow: "hidden",
  backgroundColor: "var(--bg-dark)",
  zIndex: 0,
};

// Controls layer: sits on top of AR, handles UI events
const uiLayerStyles: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  zIndex: 10,
  pointerEvents: "none", // Allow clicks to pass through to AR scene if needed (though usually we capture them in UI)
};

// Enable pointer events for actual UI elements
const interactiveElementStyle: React.CSSProperties = {
  pointerEvents: "auto",
};

const topBarStyles: React.CSSProperties = {
  position: "absolute",
  top: "10px",
  left: "10px",
  right: "10px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "10px",
  zIndex: 200,
  ...interactiveElementStyle,
};

const controlsGroupStyles: React.CSSProperties = {
  display: "flex",
  gap: "10px",
};

const iconButtonStyles: React.CSSProperties = {
  background: "rgba(0, 0, 0, 0.6)",
  border: "1px solid rgba(255, 255, 255, 0.3)",
  borderRadius: "50%",
  width: "44px",
  height: "44px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  color: "white",
  fontSize: "1.2rem",
  cursor: "pointer",
  backdropFilter: "blur(4px)",
};

// const statusIndicatorStyles: React.CSSProperties = {
//   position: "absolute",
//   bottom: "30px", // Moved to bottom for better mobile reachability
//   left: "50%",
//   transform: "translateX(-50%)",
//   width: "90%",
//   maxWidth: "400px",
//   textAlign: "center",
//   color: "white",
//   backgroundColor: "rgba(0,0,0,0.6)",
//   padding: "15px",
//   borderRadius: "12px",
//   fontSize: "1rem",
//   fontWeight: "bold",
//   border: "2px solid white",
//   transition: "background-color 0.3s, border-color 0.3s",
//   backdropFilter: "blur(4px)",
//   ...interactiveElementStyle,
// };

const errorStyles: React.CSSProperties = {
  color: "var(--danger)",
  backgroundColor: "rgba(216, 106, 123, 0.1)",
  padding: "1rem",
  borderRadius: "8px",
  border: "1px solid var(--danger)",
  maxWidth: "90%",
  margin: "2rem auto",
};

// --- REWARD OVERLAY ---
interface RewardOverlayProps {
  isStory: boolean;
  content: string;
  onNext: () => void;
}
const RewardOverlay: React.FC<RewardOverlayProps> = ({
  isStory,
  content,
  onNext,
}) => (
  <div
    style={{
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      backgroundColor: "rgba(0,0,0,0.85)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 30,
      padding: "2rem",
      backdropFilter: "blur(10px)",
      ...interactiveElementStyle,
    }}
  >
    {/* Dynamic Title */}
    <h1
      style={{
        color: isStory ? "var(--primary)" : "var(--success)",
        marginBottom: "1rem",
      }}
    >
      {isStory ? "Story Unlocked" : "Correct!"}
    </h1>

    <div
      style={{
        background: "var(--bg-panel)",
        padding: "1.5rem",
        borderRadius: "12px",
        marginBottom: "2rem",
        border: "1px solid var(--accent-soft)",
        width: "100%",
        maxWidth: "500px",
        maxHeight: "50vh", // Prevent overflow for long stories
        overflowY: "auto",
      }}
    >
      <h3
        style={{
          marginTop: 0,
          color: "var(--text-muted)",
          fontSize: "0.9rem",
          textTransform: "uppercase",
        }}
      >
        {isStory ? "Journal Entry" : "Clue / Reward"}
      </h3>
      <p
        style={{ fontSize: "1.1rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}
      >
        {content}
      </p>
    </div>
    <Button onClick={onNext} style={{ width: "100%", maxWidth: "300px" }}>
      {isStory ? "Continue Journey" : "Next Step"}
    </Button>
  </div>
);

// Helper for Haptics
const triggerHaptic = (pattern: number | number[]) => {
  if (navigator.vibrate) {
    navigator.vibrate(pattern);
  }
};

// Helper: localStorage key for "this game has started on this device"
const GAME_STARTED_KEY_PREFIX = "player_game_started_";

const getGameStartedKey = (sessionId?: string | null) =>
  `${GAME_STARTED_KEY_PREFIX}${sessionId ?? "unknown"}`;

export const PlayerPage = () => {
  const { sessionId } = useParams<{ sessionId: string }>();

  // Data State
  const [session, setSession] = useState<ISessionData | null>(null);
  const [quest, setQuest] = useState<IQuestData | null>(null);

  // UI State
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTargetVisible, setIsTargetVisible] = useState(false);
  const [isIncorrectAnswer, setIsIncorrectAnswer] = useState(false);

  // UX Features State
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );

  // Audio Ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Phase State
  type StepPhase = "scanning" | "solving" | "reward";
  const [stepPhase, setStepPhase] = useState<StepPhase>("scanning");

  // Check if quest is complete for the timer prop
  const isComplete =
    quest && session && session.currentStep > quest.steps.length;

  // --- LOGIC ---

  // Restore "started" flag from localStorage for this specific game
  useEffect(() => {
    if (!sessionId) return;
    try {
      const key = getGameStartedKey(sessionId);
      const stored = localStorage.getItem(key);
      if (stored === "true") {
        setHasStarted(true);
      }
    } catch {
      // ignore localStorage errors (Safari private mode etc.)
    }
  }, [sessionId]);

  const handleStartGame = () => {
    setHasStarted(true);
    if (!sessionId) return;
    try {
      const key = getGameStartedKey(sessionId);
      localStorage.setItem(key, "true");
    } catch {
      // ignore localStorage errors
    }
  };

  // --- WebSocket Integration ---
  const handleRemoteProgressUpdate = useCallback(
    (updatedSession: ISessionData) => {
      setSession(updatedSession);
      // If we receive an update and we were in a "wait" state, reset to scanning
      setStepPhase("scanning");
    },
    []
  );

  // Use the custom hook to connect and listen for updates
  useSessionSync(sessionId ?? null, handleRemoteProgressUpdate);

  // --- AUDIO LOGIC ---
  useEffect(() => {
    // Clean up audio on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Setup and play audio once the game starts
    if (hasStarted && quest?.settings?.backgroundMusicUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(quest.settings.backgroundMusicUrl);
        audioRef.current.loop = true;
        audioRef.current.volume = 0.4; // 40% volume so it's not overwhelming
      }

      // Browsers require interaction before playing, which `hasStarted` guarantees
      audioRef.current
        .play()
        .catch((e) => console.log("Audio play failed:", e));
    }
  }, [hasStarted, quest]);

  // --- Data Fetching and Logic ---
  useEffect(() => {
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
    if (!currentStepData) return;

    let isCorrect = false;

    // Validate based on type
    if (
      currentStepData.task.type === "wordlock" ||
      currentStepData.task.type === "code"
    ) {
      // String comparison
      const solution = currentStepData.task.solution || "";
      isCorrect = (answer as string).toLowerCase() === solution.toLowerCase();
    } else if (currentStepData.task.type === "multiple-choice") {
      // Index comparison
      const correctIndex = currentStepData.task.correctIndex ?? 0;
      isCorrect = Number(answer) === correctIndex;
    }

    if (!isCorrect) {
      setIsIncorrectAnswer(true);
      setTimeout(() => setIsIncorrectAnswer(false), 1500);
      return;
    }

    // Long vibration for success
    triggerHaptic(200);
    setStepPhase("reward");
  };

  const handleAdvanceToNextStep = async () => {
    if (!sessionId || !quest || !session) return;
    const nextStepId = session.currentStep + 1;

    try {
      const newProgress = {
        currentStep: nextStepId,
        unlockedSteps: [...session.unlockedSteps, nextStepId],
      };

      const updatedSession = await updateSessionProgress(
        sessionId,
        newProgress
      );

      setSession(updatedSession);
      setStepPhase("scanning");
      setIsTargetVisible(false);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  // --- AR HANDLERS ---

  const handleTargetFound = () => {
    setIsTargetVisible(true);
    if (stepPhase === "scanning") {
      if (currentStepData?.task.type === "none") {
        // Skip 'solving', go straight to 'reward'
        setStepPhase("reward");
      } else {
        setStepPhase("solving");
      }
    }

    if (stepPhase === "scanning") {
      triggerHaptic([50, 50, 50]);

      if (currentStepData?.task.type === "none") {
        setStepPhase("reward");
      } else {
        setStepPhase("solving");
      }
    }
  };

  const handleTargetLost = () => {
    // setIsTargetVisible(false);
  };

  // Allow user to manually go back to scanning if they want
  const handleManualRescan = () => {
    setStepPhase("scanning");
  };

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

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

  // 1. Show Start Screen if not started yet
  if (!hasStarted && quest) {
    return (
      <PlayerStartScreen
        title={quest.settings?.introTitle || quest.title}
        description={quest.settings?.introDescription || quest.description}
        onStart={handleStartGame}
      />
    );
  }

  // 2. Show Completion Screen if finished
  if (quest && session && session.currentStep > quest.steps.length) {
    return (
      <QuestCompletion
        questTitle={quest.title}
        totalSteps={quest.steps.length}
      />
    );
  }

  // 3. Show AR Gameplay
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

  // const indicatorText = isTargetVisible
  //   ? "Target Detected!"
  //   : `Find Step ${session.currentStep} Target`;

  return (
    <div style={playerPageStyles}>
      {/* 1. AR LAYER - Conditionally Mirrored */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
        }}
      >
        <ARScene
          key={`${targetUrl}-${facingMode}`}
          imageTargetSrc={targetUrl}
          facingMode={facingMode}
          onTargetFound={handleTargetFound}
          onTargetLost={handleTargetLost}
        />
      </div>

      {/* 2. UI LAYER */}
      <div style={uiLayerStyles}>
        {/* Top Controls */}
        <div style={topBarStyles}>
          {/* LEFT: Timer */}
          {session?.createdAt && (
            <SessionTimer
              startTime={session.createdAt}
              isComplete={!!isComplete}
            />
          )}

          <div style={controlsGroupStyles}>
            <button
              style={iconButtonStyles}
              onClick={() => setIsHelpOpen(true)}
              title="Help"
            >
              <HelpCircle size={24} />
            </button>
            {/* Mirror Toggle Button */}
            <button
              style={iconButtonStyles}
              onClick={toggleCamera}
              title="Switch Camera"
            >
              <RefreshCw size={24} />
            </button>

            {/* History Button */}
            <button
              style={iconButtonStyles}
              onClick={() => setIsHistoryOpen(true)}
              title="View Adventure Log"
            >
              <BookOpen size={24} />
            </button>
          </div>
        </div>

        {/* Status Indicator (Only show if scanning) */}
        {stepPhase === "scanning" && (
          // <div
          //   style={{
          //     ...statusIndicatorStyles,
          //     backgroundColor: isTargetVisible
          //       ? "rgba(40, 167, 69, 0.8)"
          //       : "rgba(0,0,0,0.6)",
          //     borderColor: isTargetVisible ? "#28a745" : "white",
          //   }}
          // >
          //   {indicatorText}
          // </div>

          <ARReticle
            status={isTargetVisible ? "detected" : "scanning"}
            label={
              isTargetVisible
                ? "Target Found"
                : `Scan Target ${session.currentStep}`
            }
          />
        )}

        {/* Puzzle Overlay */}
        {stepPhase === "solving" && isTargetVisible && (
          <div style={interactiveElementStyle}>
            <PuzzleOverlay
              task={currentStepData.task}
              hints={currentStepData.hints}
              isIncorrect={isIncorrectAnswer}
              onSolve={handleSolvePuzzle}
            />
            {/* Manual Close Button for "Sticky" UI */}
            <div
              style={{
                position: "absolute",
                top: "100px",
                width: "100%",
                textAlign: "center",
                pointerEvents: "auto",
              }}
            >
              <button
                onClick={handleManualRescan}
                style={{
                  background: "rgba(0,0,0,0.7)",
                  color: "var(--text-muted)",
                  border: "1px solid var(--accent-soft)",
                  padding: "5px 10px",
                  borderRadius: "15px",
                  cursor: "pointer",
                }}
              >
                <X size={16} /> Close & Rescan
              </button>
            </div>
          </div>
        )}

        {/* Reward Overlay */}
        {stepPhase === "reward" && (
          <RewardOverlay
            isStory={currentStepData.task.type === "none"}
            content={currentStepData.reward.content}
            onNext={handleAdvanceToNextStep}
          />
        )}
      </div>

      {/* 3. MODALS */}
      <StepHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        quest={quest}
        session={session}
      />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
};
