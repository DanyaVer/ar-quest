import React from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { ImageUploader } from "./ImageUploader";

// A minimal type for the step data
export interface StepData {
  stepId: number;
  trigger: { type: "image"; targetUrl: string };
  task: { type: "wordlock"; prompt: string; solution: string };
  reward: { type: "text"; content: string };
}

interface StepEditorProps {
  step: StepData;
  onUpdate: (updatedStep: StepData) => void;
  onDelete: () => void;
}

const stepEditorStyles: React.CSSProperties = {
  backgroundColor: "#1e1e1e",
  padding: "1.5rem",
  borderRadius: "8px",
  border: "1px solid #444",
  marginBottom: "1.5rem",
  textAlign: "left",
};
const headerStyles: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "1rem",
};
const fieldsetStyles: React.CSSProperties = {
  border: "none",
  padding: 0,
  marginBottom: "1rem",
};
const labelStyles: React.CSSProperties = {
  display: "block",
  marginBottom: "0.5rem",
  fontWeight: 500,
};

export const StepEditor = ({ step, onUpdate, onDelete }: StepEditorProps) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const [field, subField] = name.split(".");

    onUpdate({
      ...step,
      [field as keyof StepData]: {
        ...(step[field as keyof StepData] as Record<string, any>),
        [subField]: value,
      },
    });
  };

  // Specific handler for the uploader's result
  const handleUploadComplete = (url: string) => {
    onUpdate({
      ...step,
      trigger: { ...step.trigger, targetUrl: url },
    });
  };

  return (
    <div style={stepEditorStyles}>
      <div style={headerStyles}>
        <h3>Step {step.stepId}</h3>
        <Button variant="secondary" onClick={onDelete} type="button">
          Delete Step
        </Button>
      </div>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Trigger</label>
        <ImageUploader
          initialUrl={step.trigger.targetUrl}
          onUploadComplete={handleUploadComplete}
        />
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Task (Wordlock)</label>
        <Input
          name="task.prompt"
          placeholder="Question or prompt (e.g., What is the magic word?)"
          value={step.task.prompt}
          onChange={handleInputChange}
        />
        <div style={{ height: "10px" }} />
        <Input
          name="task.solution"
          placeholder="Solution (case-insensitive)"
          value={step.task.solution}
          onChange={handleInputChange}
        />
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Reward</label>
        <Textarea
          name="reward.content"
          placeholder="Text to show when puzzle is solved"
          value={step.reward.content}
          onChange={handleInputChange}
        />
      </fieldset>
    </div>
  );
};
