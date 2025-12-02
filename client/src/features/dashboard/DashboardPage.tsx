import { Edit, Play, Plus, Settings, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { deleteQuest, getAllQuests } from "../../api/questApi";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { useApi } from "../../hooks/useApi";

const containerStyles: React.CSSProperties = {
  maxWidth: "1000px",
  margin: "0 auto",
  padding: "2rem 1rem",
};

const gridStyles: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
  gap: "1.5rem",
  marginTop: "2rem",
};

const cardStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "12px",
  padding: "1.1rem",
  display: "flex",
  flexDirection: "column",
  rowGap: "0.4rem",
  transition: "transform 0.2s, border-color 0.2s",
};

const actionRowStyles: React.CSSProperties = {
  marginTop: "0.6rem",
  paddingTop: "0.6rem",
  borderTop: "1px solid var(--accent-soft)",
  display: "flex",
  alignItems: "center",
  gap: "0.4rem",
};

export const DashboardPage = () => {
  const navigate = useNavigate();
  const {
    data: quests,
    isLoading,
    execute: fetchQuests,
  } = useApi(getAllQuests);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchQuests();
  }, [fetchQuests]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent Link navigation if wrapped
    if (!window.confirm("Are you sure you want to delete this quest?")) return;

    setIsDeleting(id);
    try {
      await deleteQuest(id);
      fetchQuests(); // Refresh list
    } catch (error) {
      alert("Failed to delete quest");
    } finally {
      setIsDeleting(null);
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div style={containerStyles}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem 1rem",
        }}
      >
        <div>
          <h1 style={{ marginBottom: "0.5rem" }}>My Quests</h1>
          <p style={{ color: "var(--text-muted)", margin: 0 }}>
            Manage your AR adventures
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginLeft: "auto",
          }}
        >
          <Link to="/admin/sessions">
            <Button variant="secondary" icon={<Settings size={18} />}>
              Admin
            </Button>
          </Link>
          <Link to="/create">
            <Button icon={<Plus size={18} />}>New Quest</Button>
          </Link>
        </div>
      </div>

      {quests && quests.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "4rem",
            color: "var(--text-muted)",
            border: "2px dashed var(--accent-soft)",
            borderRadius: "12px",
            marginTop: "2rem",
          }}
        >
          <p>You haven't created any quests yet.</p>
          <Link to="/create">
            <Button variant="secondary" style={{ marginTop: "1rem" }}>
              Get Started
            </Button>
          </Link>
        </div>
      ) : (
        <div style={gridStyles}>
          {quests?.map((quest) => (
            <div key={quest._id} style={cardStyles}>
              <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.25rem" }}>
                {quest.title}
              </h3>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                  flex: 1,
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {quest.description || "No description provided."}
              </p>

              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  marginTop: "0.5rem",
                }}
              >
                {quest.steps.length} Steps •{" "}
                {new Date(quest.createdAt).toLocaleDateString()} • ID:{" "}
                {quest._id.slice(-6)}
              </div>

              <div style={actionRowStyles}>
                {/* Play / Landing */}
                <Button
                  variant="ghost"
                  style={{ padding: "6px" }}
                  title="Play / Share"
                  onClick={() => navigate(`/quest/${quest._id}`)}
                  icon={<Play size={18} color="var(--primary)" />}
                />

                {/* QR Code (Placeholder for now) */}
                {/* <Button
                  variant="ghost"
                  style={{ padding: "8px" }}
                  title="QR Code"
                  icon={<QrCode size={18} />}
                  onClick={() =>
                    alert("QR Code generation coming in Phase 11!")
                  }
                /> */}

                <div style={{ flex: 1 }} />

                {/* Edit */}
                <Button
                  variant="ghost"
                  style={{ padding: "6px" }}
                  title="Edit"
                  onClick={() => navigate(`/edit/${quest._id}`)}
                  icon={<Edit size={18} />}
                />

                {/* Delete */}
                <Button
                  variant="ghost"
                  style={{ padding: "6px", color: "var(--danger)" }}
                  title="Delete"
                  onClick={(e) => handleDelete(quest._id, e)}
                  icon={
                    isDeleting === quest._id ? <Loader /> : <Trash2 size={18} />
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
