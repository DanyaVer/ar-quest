import mongoose, { Document, Schema } from 'mongoose';

// Interface for a single Trigger
export interface ITrigger {
  type: 'image';
  targetUrl: string;
}

// Interface for a single Task
export interface ITask {
  type: 'wordlock' | 'none';
  prompt: string;
  solution?: string;
}

// Interface for a single Reward
export interface IReward {
  type: 'text' | 'image' | 'link';
  content: string;
}

// Interface for a single Step
export interface IStep {
  stepId: number;
  trigger: ITrigger;
  task: ITask;
  reward: IReward;
}

// Interface for the Quest document, extending Mongoose's Document
export interface IQuest extends Document {
  title: string;
  description: string;
  steps: IStep[];
}

const TriggerSchema: Schema = new Schema({
  type: { type: String, enum: ['image'], required: true },
  targetUrl: { type: String, required: true },
}, { _id: false });

const TaskSchema: Schema = new Schema({
  type: { type: String, enum: ['wordlock', 'none'], required: true },
  prompt: { type: String, required: true },
  solution: { type: String },
}, { _id: false });

const RewardSchema: Schema = new Schema({
  type: { type: String, enum: ['text', 'image', 'link'], required: true },
  content: { type: String, required: true },
}, { _id: false });

const StepSchema: Schema = new Schema({
  stepId: { type: Number, required: true },
  trigger: { type: TriggerSchema, required: true },
  task: { type: TaskSchema, required: true },
  reward: { type: RewardSchema, required: true },
}, { _id: false });

const QuestSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  steps: [StepSchema],
}, { timestamps: true });

export const Quest = mongoose.model<IQuest>('Quest', QuestSchema);