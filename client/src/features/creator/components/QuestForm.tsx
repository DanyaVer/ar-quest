import React, { useState } from "react";
import { createQuest } from "../../../api/questApi";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Loader } from "../../../components/ui/Loader";
import { Textarea } from "../../../components/ui/Textarea";
import { StepEditor, type StepData } from "./StepEditor";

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
  backgroundColor: "rgba(40, 167, 69, 0.2)",
  border: "1px solid #28a745",
  color: "#28a745",
  borderRadius: "8px",
};
const errorMessageStyles: React.CSSProperties = {
  padding: "1rem",
  backgroundColor: "rgba(220, 53, 69, 0.2)",
  border: "1px solid #dc3545",
  color: "#dc3545",
  borderRadius: "8px",
};

const createNewStep = (id: number): StepData => ({
  stepId: id,
  trigger: { type: "image", targetUrl: "" },
  task: { type: "wordlock", prompt: "", solution: "" },
  reward: { type: "text", content: "" },
});

export const QuestForm = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState<StepData[]>([createNewStep(1)]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successUrl, setSuccessUrl] = useState<string | null>(null);

  const handleAddStep = () => {
    setSteps([...steps, createNewStep(steps.length + 1)]);
  };

  const handleDeleteStep = (stepIdToDelete: number) => {
    setSteps(
      steps
        .filter((step) => step.stepId !== stepIdToDelete)
        .map((step, index) => ({ ...step, stepId: index + 1 })) // Re-number steps
    );
  };

  const handleUpdateStep = (updatedStep: StepData) => {
    setSteps(
      steps.map((step) =>
        step.stepId === updatedStep.stepId ? updatedStep : step
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessUrl(null);

    try {
      const payload = { title, description, steps };
      const result = await createQuest(payload);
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
        <h3>Quest Saved Successfully!</h3>
        <p>Share this link with your players:</p>
        <a href={successUrl} target="_blank" rel="noopener noreferrer">
          {successUrl}
        </a>
      </div>
    );
  }

  return (
    <form style={formStyles} onSubmit={handleSubmit}>
      <fieldset style={fieldsetStyles}>
        <label htmlFor="title" style={labelStyles}>
          Quest Title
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

      <hr style={{ borderColor: "#444" }} />

      <h2>Quest Steps</h2>
      {steps.map((step) => (
        <StepEditor
          key={step.stepId}
          step={step}
          onUpdate={handleUpdateStep}
          onDelete={() => handleDeleteStep(step.stepId)}
        />
      ))}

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
        }}
      >
        <Button
          variant="secondary"
          onClick={handleAddStep}
          type="button"
          disabled={isLoading}
        >
          Add Step
        </Button>
        {isLoading && <Loader />}
        <Button variant="primary" type="submit" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Quest"}
        </Button>
      </div>
    </form>
  );
};
