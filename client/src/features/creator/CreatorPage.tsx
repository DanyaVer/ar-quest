import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuestById, type IQuestData } from "../../api/questApi";
import { Loader } from "../../components/ui/Loader";
import { QuestForm } from "./components/QuestForm";

const pageStyles: React.CSSProperties = {
  maxWidth: "800px",
  margin: "2rem auto",
  padding: "2rem",
  backgroundColor: "var(--bg-panel)",
  borderRadius: "12px",
  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.06)",
};

export const CreatorPage = () => {
  const { questId } = useParams<{ questId: string }>();
  const [initialData, setInitialData] = useState<IQuestData | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(!!questId); // Loading if we have an ID

  useEffect(() => {
    if (questId) {
      getQuestById(questId)
        .then((data) => setInitialData(data))
        .catch((err) => console.error(err))
        .finally(() => setIsLoading(false));
    }
  }, [questId]);

  if (isLoading) return <Loader />;

  return (
    <div style={pageStyles}>
      <h1>{questId ? "Edit Quest" : "Create a New Quest"}</h1>
      <p style={{ marginBottom: "2rem", color: "var(--text-muted)" }}>
        {questId
          ? "Modify existing steps and details."
          : "Fill in the details below to build your AR quest."}
      </p>
      <QuestForm initialData={initialData} />
    </div>
  );
};
