import {
  ArrowLeft,
  FastForward,
  RefreshCw,
  RotateCcw,
  Timer,
  Trash2,
} from "lucide-react";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  deleteSession,
  getAllSessions,
  type IAdminSessionData,
  updateSessionProgress,
} from "../../api/sessionApi";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { useApi } from "../../hooks/useApi";

const pageStyles: React.CSSProperties = {
  maxWidth: "1000px",
  margin: "0 auto",
  padding: "2rem",
};

const cardStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "12px",
  padding: "1.5rem",
  marginBottom: "1rem",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "1rem",
};

const infoStyles: React.CSSProperties = {
  flex: 1,
  minWidth: "250px",
};

const actionsStyles: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
  alignItems: "center",
};

const getDuration = (startTime: string) => {
  const start = new Date(startTime).getTime();
  const now = new Date().getTime();
  const diff = Math.max(0, now - start);
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
};

export const ActiveSessionsPage = () => {
  const navigate = useNavigate();
  const {
    data: sessions,
    isLoading,
    execute: fetchSessions,
  } = useApi(getAllSessions);

  useEffect(() => {
    fetchSessions();
    // Optional: Poll every 10 seconds to see new games
    const interval = setInterval(fetchSessions, 10000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  const handleSkipStep = async (session: IAdminSessionData) => {
    if (!session.questId) return;

    const nextStep = session.currentStep + 1;
    // Don't skip beyond quest length + 1 (completion state)
    if (nextStep > session.questId.steps.length + 1) return;

    try {
      await updateSessionProgress(session._id, {
        currentStep: nextStep,
        unlockedSteps: [...session.unlockedSteps, nextStep],
      });
      fetchSessions(); // Refresh UI
    } catch (e) {
      alert("Failed to skip step");
    }
  };

  const handleResetStep = async (session: IAdminSessionData) => {
    if (session.currentStep <= 1) return;

    const prevStep = session.currentStep - 1;
    try {
      await updateSessionProgress(session._id, {
        currentStep: prevStep,
        unlockedSteps: session.unlockedSteps, // Keep history unlocked
      });
      fetchSessions();
    } catch (e) {
      alert("Failed to reset step");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this session? This will kick active players."))
      return;
    try {
      await deleteSession(id);
      fetchSessions();
    } catch (e) {
      alert("Failed to delete");
    }
  };

  if (isLoading && !sessions) return <Loader />;

  return (
    <div style={pageStyles}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            icon={<ArrowLeft size={20} />}
            style={{ padding: "8px" }}
          />
          <h1>Active Sessions</h1>
        </div>
        <Button
          variant="secondary"
          onClick={() => fetchSessions()}
          icon={<RefreshCw size={18} />}
        >
          Refresh
        </Button>
      </div>

      {sessions?.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--text-muted)" }}>
          No active games found.
        </p>
      ) : (
        sessions?.map((session) => {
          const questTitle = session.questId?.title || "Unknown Quest";
          const totalSteps = session.questId?.steps?.length || 0;
          const isComplete = session.currentStep > totalSteps;
          const lastActive = new Date(session.updatedAt).toLocaleTimeString();

          return (
            <div key={session._id} style={cardStyles}>
              <div style={infoStyles}>
                <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--primary)" }}>
                  {questTitle}
                </h3>
                <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                  <p style={{ margin: 0 }}>
                    <strong>Status:</strong>{" "}
                    {isComplete
                      ? "✅ Complete"
                      : `Step ${session.currentStep} / ${totalSteps}`}
                  </p>

                  {/* Duration Line */}
                  <p
                    style={{
                      margin: "4px 0",
                      fontSize: "0.85rem",
                      color: "var(--primary)",
                    }}
                  >
                    <Timer size={16} />
                    Running for: {getDuration(session.createdAt)}
                  </p>

                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    Last Update: {lastActive} • ID: {session._id.slice(-6)}
                  </p>
                </div>
              </div>

              <div style={actionsStyles}>
                <Button
                  variant="secondary"
                  title="Previous Step"
                  disabled={session.currentStep <= 1}
                  onClick={() => handleResetStep(session)}
                  style={{ padding: "10px" }}
                >
                  <RotateCcw size={18} />
                </Button>

                <Button
                  variant="primary"
                  title="Force Next Step"
                  disabled={isComplete}
                  onClick={() => handleSkipStep(session)}
                  icon={<FastForward size={18} />}
                >
                  Skip
                </Button>

                <div style={{ width: "10px" }} />

                <Button
                  variant="danger"
                  title="Delete Session"
                  onClick={() => handleDelete(session._id)}
                  style={{ padding: "10px" }}
                >
                  <Trash2 size={18} />
                </Button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
