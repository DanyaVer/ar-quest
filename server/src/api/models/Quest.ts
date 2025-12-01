import mongoose, { Document, Schema } from "mongoose";

// Interface for a single Trigger
export interface ITrigger {
  type: "image";
  targetUrl: string;
}

// Interface for a single Task
export interface ITask {
  type: "wordlock" | "multiple-choice" | "code" | "none";
  prompt?: string;
  solution?: string;
  options?: string[]; // For multiple-choice (Array of choices)
  correctIndex?: number; // For multiple-choice (Index of correct answer)
  codeLength?: number; // Used for code (number of digits/chars)
}

// Interface for a single Reward
export interface IReward {
  type: "text" | "image" | "link";
  content: string;
}

// Interface for a single Step
export interface IStep {
  stepId: number;
  trigger: ITrigger;
  task: ITask;
  reward: IReward;
  hints?: string[]; // Array of text hints
  audioUrl?: string; // Optional narrative audio
}

export interface IQuestSettings {
  introTitle?: string;
  introDescription?: string;
  outroText?: string;
  theme?: "default" | "cyberpunk" | "paper";
  backgroundMusicUrl?: string;
}

// Interface for the Quest document, extending Mongoose's Document
export interface IQuest extends Document {
  title: string;
  description: string;
  settings?: IQuestSettings;
  steps: IStep[];
}

const TriggerSchema: Schema = new Schema(
  {
    type: { type: String, enum: ["image"], required: true },
    targetUrl: { type: String, required: true },
  },
  { _id: false }
);

const TaskSchema: Schema = new Schema(
  {
    type: {
      type: String,
      enum: ["wordlock", "multiple-choice", "code", "none"],
      required: true,
    },
    // prompt is ONLY required if type is 'wordlock'
    prompt: {
      type: String,
      required: function (this: any) {
        return (
          this.type === "wordlock" ||
          this.type === "multiple-choice" ||
          this.type === "code"
        );
      },
    },
    // solution is ONLY required if type is 'wordlock'
    solution: {
      type: String,
      required: function (this: any) {
        return (
          this.type === "wordlock" ||
          this.type === "multiple-choice" ||
          this.type === "code"
        );
      },
    },
    options: [
      {
        type: String,
        required: function (this: any) {
          return this.type === "multiple-choice";
        },
      },
    ],
    correctIndex: {
      type: Number,
      required: function (this: any) {
        return this.type === "multiple-choice";
      },
    },
    codeLength: {
      type: Number,
      required: function (this: any) {
        return this.type === "code";
      },
    },
  },
  { _id: false }
);

const RewardSchema: Schema = new Schema(
  {
    type: { type: String, enum: ["text", "image", "link"], required: true },
    content: { type: String, required: true },
  },
  { _id: false }
);

const StepSchema: Schema = new Schema(
  {
    stepId: { type: Number, required: true },
    trigger: { type: TriggerSchema, required: true },
    task: { type: TaskSchema, required: true },
    reward: { type: RewardSchema, required: true },
    hints: [{ type: String }],
    audioUrl: { type: String },
  },
  { _id: false }
);

const SettingsSchema: Schema = new Schema(
  {
    introTitle: { type: String },
    introDescription: { type: String },
    outroText: { type: String },
    theme: { type: String, default: "default" },
    backgroundMusicUrl: { type: String },
  },
  { _id: false }
);

const QuestSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    settings: { type: SettingsSchema, default: {} },
    steps: [StepSchema],
  },
  { timestamps: true }
);

export const Quest = mongoose.model<IQuest>("Quest", QuestSchema);
