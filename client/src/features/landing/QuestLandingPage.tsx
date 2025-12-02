import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getQuestById } from "../../api/questApi";
import { createSession } from "../../api/sessionApi";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { useApi } from "../../hooks/useApi";

const pageStyles: React.CSSProperties = {
  maxWidth: "700px",
  margin: "2rem auto",
  textAlign: "center",
};

const titleStyles: React.CSSProperties = {
  fontSize: "2.5rem",
  marginBottom: "1rem",
};

const descriptionStyles: React.CSSProperties = {
  fontSize: "1.2rem",
  color: "var(--text-muted)",
  marginBottom: "2rem",
};

const infoBoxStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-panel)",
  padding: "1.5rem",
  borderRadius: "8px",
  border: "1px solid var(--accent-soft)",
  marginBottom: "2rem",
};

const errorStyles: React.CSSProperties = {
  color: "var(--danger)",
  backgroundColor: "rgba(216, 106, 123, 0.1)",
  padding: "1rem",
  borderRadius: "8px",
  border: "1px solid var(--danger)",
};

export const QuestLandingPage = () => {
  const { questId } = useParams<{ questId: string }>();
  const navigate = useNavigate(); // Hook for programmatic navigation

  const {
    data: quest,
    isLoading: isLoadingQuest,
    error: questError,
    execute: fetchQuest,
  } = useApi(getQuestById);
  const {
    isLoading: isCreatingSession,
    error: sessionError,
    execute: startSession,
  } = useApi(createSession);

  useEffect(() => {
    if (questId) {
      fetchQuest(questId);
    }
  }, [questId, fetchQuest]);

  const handleStartGame = async () => {
    if (!questId) return;

    try {
      const newSession = await startSession(questId);
      if (newSession) {
        navigate(`/play/session/${newSession._id}`);
      }
    } catch (err) {
      // Error is already set by the useApi hook, so we just need to catch the re-thrown error
      console.error("Failed to start session:", err);
    }
  };

  if (isLoadingQuest) {
    return <Loader />;
  }

  if (questError) {
    return (
      <div style={pageStyles}>
        <h2>Error Loading Quest</h2>
        <p style={errorStyles}>{questError}</p>
        <Button onClick={() => navigate("/")} style={{ marginTop: "1rem" }}>
          Back to Home
        </Button>
      </div>
    );
  }

  if (!quest) {
    return (
      <div style={pageStyles}>
        <p>No quest data found.</p>
      </div>
    );
  }

  return (
    <div style={pageStyles}>
      <h1 style={titleStyles}>{quest.title}</h1>
      <p style={descriptionStyles}>{quest.description}</p>

      <div style={infoBoxStyles}>
        <p>
          This quest has <strong>{quest.steps.length}</strong> step(s).
        </p>
        <p>Are you ready to begin?</p>
      </div>

      <Button
        variant="primary"
        onClick={handleStartGame}
        disabled={isCreatingSession}
        style={{ padding: "1rem 2rem", fontSize: "1.2rem" }}
      >
        {isCreatingSession ? "Starting..." : "Start New Game"}
      </Button>

      {sessionError && (
        <p style={{ ...errorStyles, marginTop: "1rem" }}>{sessionError}</p>
      )}
    </div>
  );
};
