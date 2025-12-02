import { Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  createQuest,
  updateQuest,
  type IQuestData,
  type IQuestSettings,
  type IStep,
} from "../../../api/questApi";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Loader } from "../../../components/ui/Loader";
import { Textarea } from "../../../components/ui/Textarea";
import { QuestSettings } from "./QuestSettings";
import { StepEditor } from "./StepEditor";

const formStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1.5rem",
  textAlign: "left",
};
const fieldsetStyles: React.CSSProperties = {
  border: "none",
  padding: 0,
};
const labelStyles: React.CSSProperties = {
  display: "block",
  marginBottom: "0.5rem",
  fontWeight: 500,
};
const successMessageStyles: React.CSSProperties = {
  padding: "1rem",
  backgroundColor: "rgba(91, 166, 106, 0.12)", // soft success tint
  border: "1px solid var(--success)",
  color: "var(--success)",
  borderRadius: "8px",
};
const errorMessageStyles: React.CSSProperties = {
  padding: "1rem",
  backgroundColor: "rgba(216, 106, 123, 0.12)", // soft danger tint
  border: "1px solid var(--danger)",
  color: "var(--danger)",
  borderRadius: "8px",
};

const createNewStep = (id: number): IStep => ({
  stepId: id,
  trigger: { type: "image", targetUrl: "" },
  task: { type: "wordlock", prompt: "", solution: "" },
  reward: { type: "text", content: "" },
  hints: [],
});

interface QuestFormProps {
  initialData?: IQuestData;
}

export const QuestForm = ({ initialData }: QuestFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [settings, setSettings] = useState<IQuestSettings>({});
  const [steps, setSteps] = useState<IStep[]>([createNewStep(1)]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successUrl, setSuccessUrl] = useState<string | null>(null);

  // Load initial data if provided (Edit Mode)
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
      setSettings(initialData.settings || {});
      setSteps(initialData.steps);
    }
  }, [initialData]);

  const handleAddStep = () => {
    setSteps([...steps, createNewStep(steps.length + 1)]);
  };

  const handleDeleteStep = (stepIdToDelete: number) => {
    if (steps.length === 1) return; // Prevent deleting the last step
    const newSteps = steps
      .filter((step) => step.stepId !== stepIdToDelete)
      .map((step, index) => ({ ...step, stepId: index + 1 })); // Re-number steps

    setSteps(newSteps);
  };

  const handleUpdateStep = (updatedStep: IStep) => {
    setSteps(
      steps.map((step) =>
        step.stepId === updatedStep.stepId ? updatedStep : step
      )
    );
  };

  const handleMoveStep = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return; // Can't move first step up
    if (direction === "down" && index === steps.length - 1) return; // Can't move last step down

    const newSteps = [...steps];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    // Swap elements
    [newSteps[index], newSteps[targetIndex]] = [
      newSteps[targetIndex],
      newSteps[index],
    ];

    // Re-assign stepIds to ensure they remain sequential (1, 2, 3...)
    // This is crucial because our game logic relies on stepId math.
    const reindexedSteps = newSteps.map((step, idx) => ({
      ...step,
      stepId: idx + 1,
    }));

    setSteps(reindexedSteps);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    // TODO: setSuccessUrl(null);

    try {
      const payload = { title, description, settings, steps };
      let result;

      if (initialData && initialData._id) {
        // Update Mode
        result = await updateQuest(initialData._id, payload);
      } else {
        // Create Mode
        result = await createQuest(payload);
      }

      const url = `${window.location.origin}/quest/${result._id}`;
      setSuccessUrl(url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (successUrl) {
    return (
      <div style={successMessageStyles}>
        <h3 style={{ color: "var(--success)" }}>
          {initialData ? "Quest Updated!" : "Quest Created!"}
        </h3>
        <p>Share this link with your players:</p>
        <div
          style={{
            display: "flex",
            gap: "1rem",
            justifyContent: "center",
            marginTop: "1rem",
          }}
        >
          <Button onClick={() => (window.location.href = "/")}>
            Back to Dashboard
          </Button>
          <Button
            variant="secondary"
            onClick={() => (window.location.href = successUrl)}
          >
            Go to Quest Page
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form style={formStyles} onSubmit={handleSubmit}>
      <fieldset style={fieldsetStyles}>
        <label htmlFor="title" style={labelStyles}>
          Internal Quest Title
        </label>
        <Input
          id="title"
          placeholder="e.g., The Secret of the Old Library"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label htmlFor="description" style={labelStyles}>
          Description
        </label>
        <Textarea
          id="description"
          placeholder="A short description for your quest"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </fieldset>

      <hr style={{ borderColor: "var(--accent-soft)", width: "100%" }} />

      <QuestSettings settings={settings} onUpdate={setSettings} />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Quest Steps</h2>
        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
          {steps.length} Steps
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {steps.map((step, index) => (
          <StepEditor
            key={step.stepId}
            step={step}
            index={index}
            totalSteps={steps.length}
            onUpdate={handleUpdateStep}
            onDelete={() => handleDeleteStep(step.stepId)}
            onMove={handleMoveStep}
          />
        ))}
      </div>

      {error && (
        <p style={errorMessageStyles}>
          <strong>Failed to save quest:</strong> {error}
        </p>
      )}

      <div
        style={{
          display: "flex",
          gap: "1rem",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "1rem",
        }}
      >
        <Button
          variant="secondary"
          onClick={handleAddStep}
          type="button"
          disabled={isLoading}
          icon={<Plus size={18} />}
        >
          Add Step
        </Button>
        {isLoading && <Loader />}
        <Button variant="primary" type="submit" disabled={isLoading}>
          {isLoading
            ? "Saving..."
            : initialData
            ? "Update Quest"
            : "Save Quest"}
        </Button>
      </div>
    </form>
  );
};
