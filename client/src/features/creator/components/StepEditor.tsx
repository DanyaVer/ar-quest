import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import React from "react";
import type { IStep } from "../../../api/questApi";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { MindUploader } from "./MindUploader";

interface StepEditorProps {
  step: IStep;
  index: number;
  totalSteps: number;
  onUpdate: (updatedStep: IStep) => void;
  onDelete: () => void;
  onMove: (index: number, direction: "up" | "down") => void;
}

const stepEditorStyles: React.CSSProperties = {
  backgroundColor: "var(--bg-panel)",
  padding: "1.5rem",
  borderRadius: "8px",
  border: "1px solid var(--accent-soft)",
  marginBottom: "1.5rem",
  textAlign: "left",
  position: "relative",
};
const headerStyles: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "1rem",
  borderBottom: "1px solid var(--accent-soft)",
  paddingBottom: "0.75rem",
};
const controlGroupStyles: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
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
  color: "var(--text-muted)",
};
const selectStyles: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  backgroundColor: "var(--bg-panel)",
  border: "1px solid var(--accent-soft)",
  borderRadius: "6px",
  color: "var(--text-main)",
  fontSize: "1rem",
  marginBottom: "1rem",
};

export const StepEditor = ({
  step,
  index,
  totalSteps,
  onUpdate,
  onDelete,
  onMove,
}: StepEditorProps) => {
  const handleTaskTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as any;
    const baseTask = { prompt: step.task.prompt, type: newType };

    // Set defaults based on type
    if (newType === "multiple-choice") {
      onUpdate({
        ...step,
        task: { ...baseTask, options: ["", ""], correctIndex: 0 },
      });
    } else if (newType === "code") {
      onUpdate({
        ...step,
        task: { ...baseTask, solution: "", codeLength: 4 },
      });
    } else {
      onUpdate({ ...step, task: { ...baseTask, solution: "" } });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const [field, subField] = name.split(".");

    if (
      field === "task" &&
      subField === "solution" &&
      step.task.type === "code"
    ) {
      // Auto-update code length when solution changes
      onUpdate({
        ...step,
        task: { ...step.task, solution: value, codeLength: value.length },
      });
      return;
    }

    onUpdate({
      ...step,
      [field as keyof IStep]: {
        ...(step[field as keyof IStep] as Record<string, any>),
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

  // --- Multiple Choice Handlers ---
  const handleOptionChange = (optIndex: number, val: string) => {
    const newOptions = [...(step.task.options || [])];
    newOptions[optIndex] = val;
    onUpdate({ ...step, task: { ...step.task, options: newOptions } });
  };

  const handleAddOption = () => {
    const newOptions = [...(step.task.options || []), ""];
    onUpdate({ ...step, task: { ...step.task, options: newOptions } });
  };

  const handleRemoveOption = (optIndex: number) => {
    const newOptions = (step.task.options || []).filter(
      (_, i) => i !== optIndex
    );
    // Adjust correct index if needed
    let newCorrect = step.task.correctIndex || 0;
    if (newCorrect >= newOptions.length)
      newCorrect = Math.max(0, newOptions.length - 1);

    onUpdate({
      ...step,
      task: { ...step.task, options: newOptions, correctIndex: newCorrect },
    });
  };

  const setCorrectOption = (optIndex: number) => {
    onUpdate({ ...step, task: { ...step.task, correctIndex: optIndex } });
  };

  // --- HINT HANDLERS ---
  const handleAddHint = () => {
    const newHints = [...(step.hints || []), ""];
    onUpdate({ ...step, hints: newHints });
  };

  const handleHintChange = (hintIndex: number, val: string) => {
    const newHints = [...(step.hints || [])];
    newHints[hintIndex] = val;
    onUpdate({ ...step, hints: newHints });
  };

  const handleRemoveHint = (hintIndex: number) => {
    const newHints = (step.hints || []).filter((_, i) => i !== hintIndex);
    onUpdate({ ...step, hints: newHints });
  };

  return (
    <div style={stepEditorStyles}>
      <div style={headerStyles}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <h3 style={{ margin: 0 }}>Step {step.stepId}</h3>

          {/* MOVE BUTTONS */}
          <div style={controlGroupStyles}>
            <Button
              variant="secondary"
              style={{ padding: "6px" }}
              disabled={index === 0}
              onClick={() => onMove(index, "up")}
              title="Move Up"
            >
              <ArrowUp size={16} />
            </Button>
            <Button
              variant="secondary"
              style={{ padding: "6px" }}
              disabled={index === totalSteps - 1}
              onClick={() => onMove(index, "down")}
              title="Move Down"
            >
              <ArrowDown size={16} />
            </Button>
          </div>
        </div>

        <Button
          variant="danger"
          style={{ padding: "8px" }}
          onClick={onDelete}
          title="Delete Step"
        >
          <Trash2 size={18} />
        </Button>
      </div>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Target File (.mind)</label>
        <MindUploader
          initialUrl={step.trigger.targetUrl}
          onUploadComplete={handleUploadComplete}
        />
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Step Task Type</label>
        <select
          name="task.type"
          value={step.task.type}
          onChange={handleTaskTypeChange}
          style={selectStyles}
        >
          <option value="wordlock">🧩 Wordlock (Single Answer)</option>
          <option value="code">🔢 Code (Split Input)</option>
          <option value="multiple-choice">☑️ Multiple Choice</option>
          <option value="none">📖 Story / Info Only</option>
        </select>

        {/* --- WORDLOCK UI --- */}
        {step.task.type === "wordlock" && (
          <div
            style={{
              paddingLeft: "1rem",
              borderLeft: "2px solid var(--accent-soft)",
            }}
          >
            <label style={labelStyles}>Question</label>
            <Input
              name="task.prompt"
              placeholder="e.g. What is the password?"
              value={step.task.prompt}
              onChange={handleInputChange}
            />
            <div style={{ height: "10px" }} />
            <label style={labelStyles}>Answer</label>
            <Input
              name="task.solution"
              placeholder="Case-insensitive"
              value={step.task.solution}
              onChange={handleInputChange}
            />
          </div>
        )}

        {/* --- CODE UI --- */}
        {step.task.type === "code" && (
          <div
            style={{
              paddingLeft: "1rem",
              borderLeft: "2px solid var(--accent-soft)",
            }}
          >
            <label style={labelStyles}>Prompt</label>
            <Input
              name="task.prompt"
              placeholder="e.g. Enter the 4-digit code found on the wall"
              value={step.task.prompt}
              onChange={handleInputChange}
            />
            <div style={{ height: "10px" }} />
            <label style={labelStyles}>Correct Code</label>
            <Input
              name="task.solution"
              placeholder="e.g. 1234"
              value={step.task.solution}
              onChange={handleInputChange}
            />
            <div
              style={{
                marginTop: "0.5rem",
                fontSize: "0.85rem",
                color: "var(--text-muted)",
              }}
            >
              Code Length: {step.task.codeLength || 0} characters
            </div>
          </div>
        )}

        {/* --- MULTIPLE CHOICE UI --- */}
        {step.task.type === "multiple-choice" && (
          <div
            style={{
              paddingLeft: "1rem",
              borderLeft: "2px solid var(--accent-soft)",
            }}
          >
            <label style={labelStyles}>Question</label>
            <Input
              name="task.prompt"
              value={step.task.prompt}
              onChange={handleInputChange}
            />

            <label style={{ ...labelStyles, marginTop: "1rem" }}>
              Options (Select correct answer)
            </label>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {step.task.options?.map((opt, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <input
                    type="radio"
                    name={`correct-${step.stepId}`}
                    checked={step.task.correctIndex === i}
                    onChange={() => setCorrectOption(i)}
                    style={{ width: "20px", height: "20px" }}
                  />
                  <Input
                    value={opt}
                    onChange={(e) => handleOptionChange(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                  />
                  <Button
                    variant="ghost"
                    onClick={() => handleRemoveOption(i)}
                    style={{ padding: "8px" }}
                  >
                    <X size={16} />
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={handleAddOption}
                icon={<Plus size={16} />}
                style={{ width: "fit-content", marginTop: "0.5rem" }}
              >
                Add Option
              </Button>
            </div>
          </div>
        )}
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>Hints (Optional)</label>
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
        >
          {step.hints?.map((hint, i) => (
            <div
              key={i}
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <span
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                  width: "20px",
                }}
              >
                {i + 1}.
              </span>
              <Input
                value={hint}
                onChange={(e) => handleHintChange(i, e.target.value)}
                placeholder={`Hint #${i + 1}`}
              />
              <Button
                variant="ghost"
                onClick={() => handleRemoveHint(i)}
                style={{ padding: "8px" }}
              >
                <X size={16} />
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            onClick={handleAddHint}
            icon={<Plus size={16} />}
            style={{
              width: "fit-content",
              marginTop: "0.5rem",
              fontSize: "0.9rem",
              padding: "8px 12px",
            }}
          >
            Add Hint
          </Button>
        </div>
      </fieldset>

      <fieldset style={fieldsetStyles}>
        <label style={labelStyles}>
          {step.task.type === "none"
            ? "Story Content"
            : "Reward / Clue after solving"}
        </label>
        <Textarea
          name="reward.content"
          placeholder={
            step.task.type === "none"
              ? "Write the story part here..."
              : "Text to show when puzzle is solved"
          }
          value={step.reward.content}
          onChange={handleInputChange}
          rows={4}
        />
      </fieldset>
    </div>
  );
};
